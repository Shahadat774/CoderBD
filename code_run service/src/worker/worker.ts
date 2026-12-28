
import { Worker } from 'bullmq';
import { runAllTestCases } from '../docker/run_all_testcase.js';
import { connection } from '../config/redis.config.js';

const submitWorker = new Worker(
  'submit',
  async (job) => {
    const { problem, code, language = 'py' } = job.data.data;

    // Run ALL test cases inside 1 single container (no loop needed here!)
    const verdictResult = await runAllTestCases(language, code, problem, 2000);

    console.log(`Job ${job.id} finished:`, verdictResult);

    // TODO: Save verdictResult.status to MongoDB
    // await updateSubmissionStatus(submissionId, verdictResult);

    return verdictResult;
  },
  {
    connection,
    concurrency: 2,
  }
);

submitWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});

