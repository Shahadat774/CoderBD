import { Worker } from 'bullmq';
import { connection } from '../config/redis.config.js';


const submitWorker = new Worker(
  'submit',
  async (job) => {
   // console.log(`Processing job ${job.id} (${job.name}):`, job.data);
   console.log(job.data.data.problem);
    // Perform your background task here
    return { deliveredTo: job.data.to };
  },
  {
    connection: connection,
    concurrency: 5,
  }
);

submitWorker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed:`, result);
});

submitWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});
