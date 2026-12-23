import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export const createSubmissionSchema = z
  .object({
    problemId: z
      .string(),
    language: z.enum(['py', 'cpp']),
    code: z.string().min(1, 'Code is required').max(100_000, 'Code too long'),
    status: z.enum(['running', 'accepted', 'wrong_answer']).optional(),
  })

export default async function Submit_INput_validation(req:Request,res:Response,next:NextFunction){
    try{
      const r=await createSubmissionSchema.parseAsync(req.body);
      if(r){
        next();
      }
      else{
      res.json("invalid input");}
    }
    catch(e){
     res.send(e);
    }
} 