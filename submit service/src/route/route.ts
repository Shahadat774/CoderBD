import express from 'express';
import Submit_INput_validation from '../validation/submit.validation.js';
import { MakeSubmit } from '../controller/problem_submit.coltroller.js';
const route=express.Router();
route.post('/submit',Submit_INput_validation,MakeSubmit);
export default route;