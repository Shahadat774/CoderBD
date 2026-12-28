import Docker from 'dockerode';
import { PassThrough, Readable } from 'stream';

const docker = new Docker();

interface TestCase {
  input: string;
  output: string;
}

export interface JudgeResult {
  status: 'accepted' | 'wrong_answer' | 'tle' | 'runtime_error' | 'compilation_error';
  failedTestCase?: number;
  error?: string;
}

export async function runAllTestCases(
  language: 'py' | 'cpp',
  code: string,
  testcases: TestCase[],
  timeLimitMs = 2000
): Promise<JudgeResult> {
  let container: Docker.Container | null = null;

  try {
    const b64Code = Buffer.from(code).toString('base64');
    const b64Tests = Buffer.from(JSON.stringify(testcases)).toString('base64');
    const timeoutSec = Math.max(1, Math.ceil(timeLimitMs / 1000));

    // Mini judge script that loops over all test cases inside the container
    const runnerScript = `
import json, subprocess, sys

with open("tests.json") as f:
    tests = json.load(f)

def norm(s):
    return "\\n".join(line.strip() for line in s.strip().splitlines())

for idx, tc in enumerate(tests, start=1):
    try:
        proc = subprocess.run(
            ${language === 'py' ? '["python3", "main.py"]' : '["./main"]'},
            input=tc["input"],
            text=True,
            capture_output=True,
            timeout=${timeoutSec}
        )
    except subprocess.TimeoutExpired:
        print(json.dumps({"status": "tle", "failedTestCase": idx}))
        sys.exit(0)

    if proc.returncode != 0:
        print(json.dumps({"status": "runtime_error", "failedTestCase": idx, "error": proc.stderr[:500]}))
        sys.exit(0)

    if norm(proc.stdout) != norm(tc["output"]):
        print(json.dumps({"status": "wrong_answer", "failedTestCase": idx}))
        sys.exit(0)

print(json.dumps({"status": "accepted"}))
`.trim();

    const b64Runner = Buffer.from(runnerScript).toString('base64');

    const cmd =
      language === 'py'
        ? `echo "${b64Code}" | base64 -d > main.py && echo "${b64Tests}" | base64 -d > tests.json && echo "${b64Runner}" | base64 -d > runner.py && python3 runner.py`
        : `echo "${b64Code}" | base64 -d > main.cpp && (g++ -O2 main.cpp -o main 2> err.txt || (echo '{"status":"compilation_error"}' && exit 0)) && echo "${b64Tests}" | base64 -d > tests.json && echo "${b64Runner}" | base64 -d > runner.py && python3 runner.py`;

    container = await docker.createContainer({
      Image: language === 'py' ? 'python:3.12-alpine' : 'cpp-lite:latest',
      Cmd: ['sh', '-c', cmd],
      WorkingDir: '/tmp',
      Tty: false,
      HostConfig: {
        AutoRemove: false,
        Memory: 128 * 1024 * 1024,
        MemorySwap: 128 * 1024 * 1024,
        NanoCpus: 500_000_000,
        PidsLimit: 64,
        NetworkMode: 'none',
        ReadonlyRootfs: true,
        Tmpfs: { '/tmp': 'rw,exec,nosuid,size=32m' },
      },
    });

    await container.start();

    // Safety kill if the whole batch somehow hangs
    const totalTimeout = timeLimitMs * testcases.length + 5000;
    const timer = setTimeout(() => container?.kill().catch(() => {}), totalTimeout);

    await container.wait();
    clearTimeout(timer);

    const logBuffer = await container.logs({ stdout: true, stderr: true });
    let stdout = '';
    let stderr = '';

    const stdoutStream = new PassThrough();
    const stderrStream = new PassThrough();
    stdoutStream.on('data', (chunk) => (stdout += chunk.toString('utf8')));
    stderrStream.on('data', (chunk) => (stderr += chunk.toString('utf8')));

    docker.modem.demuxStream(Readable.from(logBuffer), stdoutStream, stderrStream);
    await new Promise((resolve) => setImmediate(resolve));

    const trimmedOut = stdout.trim();
    if (!trimmedOut) {
      return { status: 'runtime_error', error: stderr.trim() || 'Empty container output' };
    }

    return JSON.parse(trimmedOut) as JudgeResult;
  } finally {
    if (container) {
      await container.remove({ force: true }).catch(() => {});
    }
  }
}
