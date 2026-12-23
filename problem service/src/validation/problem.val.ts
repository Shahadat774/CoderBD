import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export const testcaseSchema = z.object({
  input: z.string().min(1, 'Testcase input is required'),
  output: z.string().min(1, 'Testcase output is required'),
});

export const createProblemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(120, 'Name too long'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(5000, 'Description too long'),
  category: z.enum(['easy', 'medium', 'hard']),
  testcase: z
    .array(testcaseSchema)
    .min(1, 'At least one testcase is required'),
});
 
export const problemInputValidate=async(req:Request,res:Response,next:NextFunction)=>{
    try{
      const result= await createProblemSchema.parseAsync(req.body);
      if(result){
        next();
      }
    }
    catch(e){
        console.error(e);
        res.status(400).json("invalide input");
        next(e);
    }

}
