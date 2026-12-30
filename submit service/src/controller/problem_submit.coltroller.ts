import type { Request, Response } from "express";
import { CreateProblemSubmit, UpdateProblemSubmitStatus } from "../service/submit.service.js";

export const MakeSubmit=async(req:Request,res:Response)=>{
 try{
   const result=await CreateProblemSubmit(req.body);
   res.send(result);
 }
 catch(e){
    res.send(e);
 }
} 

export const EditStatus=async(req:Request,res:Response)=>{
 try{
   const result=await UpdateProblemSubmitStatus(req.body.id,req.body.status);
   res.send(result);
 }
 catch(e){
    res.send(e);
 }
} 