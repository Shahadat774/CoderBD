import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/mongodb.config.js';
import router from './route/route.js';
const app = express();
dotenv.config();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('',router)
connectDB();
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
