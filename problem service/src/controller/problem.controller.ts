import type { Request, Response } from "express";
import { EditProblem, FindProblem, FindTotalProblems, MakeProblem, RemoveProblem } from "../service/problem.service.js";


export const Create_problem=async(req:Request,res:Response)=>{
  try{
   const result=await MakeProblem(req.body);
   res.send(result);
  }
  catch(e){
   res.send(e);
  }
}

export const find_problems=async(req:Request,res:Response)=>{
  try{
   const result=await FindTotalProblems();
   res.send(result);
  }
  catch(e){
   res.send(e);
  }
}

export const find_problem_by_id=async(req:Request,res:Response)=>{
  try{
    const id =req.params.id;
     if (typeof id !== "string") {
      return res.status(400).json({ error: "Invalid or missing ID" });
         }
   const result=await FindProblem(id);
   res.send(result);
  }
  catch(e){
   res.send(e);
  }
}

export const Edit_problem=async(req:Request,res:Response)=>{
  try{
    const id = req.params.id; 

     if (typeof id !== "string") {
      return res.status(400).json({ error: "Invalid or missing ID" });
         }
   const result=await EditProblem(id,req.body);
   res.send(result);
  }
  catch(e){
   res.send(e);
  }
}

export const delete_problem=async(req:Request,res:Response)=>{
  try{
   const result=await RemoveProblem(req.body);
   res.send(result);
  }
  catch(e){
   res.send(e);
  }
}