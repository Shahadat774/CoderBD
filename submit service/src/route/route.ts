import express from 'express';
import Submit_INput_validation from '../validation/submit.validation.js';
import { EditStatus, MakeSubmit } from '../controller/problem_submit.coltroller.js';
const route=express.Router();
route.post('/submit',Submit_INput_validation,MakeSubmit);
route.put('/updatestatus',EditStatus);
export default route;