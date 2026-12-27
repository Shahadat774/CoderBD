import Docker from 'dockerode';
import { PassThrough, Readable } from 'stream';

const docker = new Docker();

export async function runContainer(
  code: string,
  stdin = '9',
  timeoutMs = 2000
): Promise<{ stdout: string; stderr: string; exitCode: number; timedOut: boolean }> {
  let container: Docker.Container | null = null;

  try {
    const b64Code = Buffer.from(code).toString('base64');
    const b64Input = Buffer.from(stdin).toString('base64');

    container = await docker.createContainer({
      Image: 'python:3.12-alpine',
      Cmd: [
        'sh',
        '-c',
        `echo "${b64Code}" | base64 -d > main.py && echo "${b64Input}" | base64 -d | python3 main.py`,
      ],
      WorkingDir: '/tmp',
      Tty: false,
      HostConfig: {
        AutoRemove: false, // False so we can safely read logs before removing in finally
        Memory: 128 * 1024 * 1024,
        MemorySwap: 128 * 1024 * 1024,
        NanoCpus: 500_000_000, // 0.5 CPU
        PidsLimit: 64, // Stop fork bombs
        NetworkMode: 'none',
        ReadonlyRootfs: true,
        Tmpfs: { '/tmp': 'rw,exec,nosuid,size=32m' },
      },
    });

    await container.start();

    // Enforce timeout so infinite loops get killed
    let timedOut = false;
    const timer = setTimeout(async () => {
      timedOut = true;
      try {
        await container?.kill();
      } catch {}
    }, timeoutMs);

    const status = await container.wait();
    clearTimeout(timer);

    // Properly demux stdout and stderr (strips Docker's 8-byte binary headers)
    const logBuffer = await container.logs({ stdout: true, stderr: true });
    let stdout = '';
    let stderr = '';

    const stdoutStream = new PassThrough();
    const stderrStream = new PassThrough();
    stdoutStream.on('data', (chunk) => (stdout += chunk.toString('utf8')));
    stderrStream.on('data', (chunk) => (stderr += chunk.toString('utf8')));

    docker.modem.demuxStream(Readable.from(logBuffer), stdoutStream, stderrStream);
    await new Promise((resolve) => setImmediate(resolve));

    return {
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      exitCode: status.StatusCode,
      timedOut,
    };
  } finally {
    // Always clean up container even if an error or timeout occurs
    if (container) {
      await container.remove({ force: true }).catch(() => {});
    }
  }
}

// Example call (note: no leading indentation in the code string)
//runContainer(`for i in range(5):\n    print(i)`).then(console.log);
