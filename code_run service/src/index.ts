import express from 'express';
import dotenv from 'dotenv';
//import  './worker/worker.js'
import { Runcode_in_container } from './service/submit.service.js';
const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;
app.use(express.json());
Runcode_in_container();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
