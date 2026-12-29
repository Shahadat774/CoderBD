import Docker from 'dockerode';
import { PassThrough, Readable } from 'stream';

const docker = new Docker();

interface TestCase {
  input: string;
  output: string;
}

const normalize = (str: string) =>
  str.trim().split('\n').map((l) => l.trim()).join('\n');

export async function runContainer(
  language: 'py' | 'cpp',
  code: string,
  testcases: TestCase[],
  timeoutSec = 2
): Promise<string> {
  let container: Docker.Container | null = null;

  try {
    const b64Code = Buffer.from(code).toString('base64');

    // 1. Write all inputs into in_0.txt, in_1.txt, ...
    const writeInputs = testcases
      .map((tc, i) => `echo "${Buffer.from(tc.input).toString('base64')}" | base64 -d > in_${i}.txt`)
      .join(' && ');

    // 2. Run code against each input file with `timeout` and print a separator
    const runBin = language === 'py' ? 'python3 copy.py' : './main';
    const runAll = testcases
      .map((_, i) => `timeout ${timeoutSec} ${runBin} < in_${i}.txt || exit $?; echo "===END==="`)
      .join(' && ');

    // 3. Combine into one command (compiles C++ once!)
    const cmd =
      language === 'py'
        ? `echo "${b64Code}" | base64 -d > copy.py && ${writeInputs} && ${runAll}`
        : `echo "${b64Code}" | base64 -d > copy.cpp && g++ -O2 copy.cpp -o main && ${writeInputs} && ${runAll}`;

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
    const status = await container.wait();

    // Read stdout
    const logBuffer = await container.logs({ stdout: true, stderr: true });
    let stdout = '';
    const stdoutStream = new PassThrough();
    const stderrStream = new PassThrough();
    stdoutStream.on('data', (c) => (stdout += c.toString('utf8')));
    docker.modem.demuxStream(Readable.from(logBuffer), stdoutStream, stderrStream);
    await new Promise((r) => setImmediate(r));

    // 4. Check exit code (Alpine `timeout` exits with 124 or 143 on TLE)
    if (status.StatusCode === 124 || status.StatusCode === 143) return 'tle';
    if (status.StatusCode !== 0) return 'runtime_error';

    // 5. Split outputs by `===END===` and compare with expected outputs
    const outputs = stdout.split('===END===');
    for (let i = 0; i < testcases.length; i++) {
      if (normalize(outputs[i] || '') !== normalize(testcases[i]?.output ?? '')) {
        return 'wrong_answer';
      }
    }

    return 'accepted';
  } finally {
    // Removed ONLY ONCE per job!
    if (container) {
      await container.remove({ force: true }).catch(() => {});
    }
  }
}
