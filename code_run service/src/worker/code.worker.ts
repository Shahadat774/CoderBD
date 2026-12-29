import { Worker } from 'bullmq';
import { runContainer } from '../docker/create_container.js';
import { connection } from '../config/redis.config.js';

const submitWorker = new Worker(
  'submit',
  async (job) => {
    const { problem, language, code } = job.data.data;
    const testcases = Array.isArray(problem) ? problem : problem.testcase;

    // 1 container created, all testcases judged, 1 container removed!
    const verdict = await runContainer(language, code, testcases, 2);

    console.log(`Job ${job.id} finished with verdict: ${verdict}`);
    return { verdict };
  },
  {
    connection,
    concurrency: 2,
  }
);

submitWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});

export default submitWorker;
