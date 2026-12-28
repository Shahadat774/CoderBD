import express from 'express';
import dotenv from 'dotenv';
import  './worker/worker.js'

const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;
app.use(express.json());


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
