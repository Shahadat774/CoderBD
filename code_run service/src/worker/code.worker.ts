
import { Worker } from 'bullmq';
import { runContainer } from '../docker/create_container.js';
import { connection } from '../config/redis.config.js';

// Helper to clean up extra spaces or newline differences (\r\n vs \n)
const normalize = (str: string) =>
  str
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .join('\n');

const submitWorker = new Worker(
  'submit',
  async (job) => {
    // Extract fields from job.data.data (matching your submissionQueue.add call)
    const { problem, code } = job.data.data;
    //console.log(code)
    let finalVerdict = 'accepted';

    // Loop through every test case in the problem
    
    for (let i = 0; i < problem.length; i++) {
      const tc = problem[i];

      // 1. Pass user's code and this test case's input into runContainer
      const result = await runContainer(code, tc.input, 2000);

      // 2. Check Time Limit Exceeded
      if (result.timedOut) {
        finalVerdict = 'tle';
        break;
      }

      // 3. Check Runtime / Syntax Error
      if (result.exitCode !== 0) {
        finalVerdict = 'runtime_error';
        break;
      }

      // 4. Check if stdout matches expected output
      if (normalize(result.stdout) !== normalize(tc.output)) {
        finalVerdict = 'wrong_answer';
        break;
      }
    }

    console.log(`Job ${job.id} finished with verdict: ${finalVerdict}`);

    // TODO: Update the submission document in MongoDB with finalVerdict
    // await updateSubmissionStatus(submissionId, finalVerdict);

    return { verdict: finalVerdict };
  },
  {
    connection: connection,
    concurrency: 5,
  }
);
submitWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});
