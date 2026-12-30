import { Worker } from 'bullmq';
import { runContainer } from '../docker/create_container.js';
import { connection } from '../config/redis.config.js';
import { UpdateSubmitStatus } from '../api/update.status.js';

const submitWorker = new Worker(
  'submit',
  async (job) => {
    const { problem, language, code ,submit_id} = job.data.data;
    const testcases = Array.isArray(problem) ? problem : problem.testcase;

    const verdict = await runContainer(language, code, testcases, 2);
    await UpdateSubmitStatus(submit_id,verdict);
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
