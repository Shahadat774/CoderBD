import express from 'express';
import dotenv from 'dotenv';
import  './worker/code.worker.js'
import { pullImage } from './docker/pull.dockerimage.js';

const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;
app.use(express.json());
pullImage('python:3.12-alpine')
//pullImage('cpp-lite:latest')

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
