import type { Request, Response } from "express";
import { CreateProblemSubmit } from "../service/submit.service.js";

export const MakeSubmit=async(req:Request,res:Response)=>{
 try{
   const result=await CreateProblemSubmit(req.body);
   res.send(result);
 }
 catch(e){
    res.send(e);
 }
} 