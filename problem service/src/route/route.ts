import express from 'express';
import { Create_problem, delete_problem, Edit_problem, find_problem_by_id, find_problems } from '../controller/problem.controller.js';
import { problemInputValidate } from '../validation/problem.val.js';
const router=express.Router();
router.get('/problems',find_problems);
router.post('/addproblem',problemInputValidate,Create_problem);
router.get('/problem/:id',find_problem_by_id);
router.delete('/removeproblem',delete_problem);
router.put('update/:id',Edit_problem)
export default router;