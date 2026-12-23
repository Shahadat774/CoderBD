
import type { CreateProblemDTO } from "../dto/problem.dto.js";
import { createProblem, deleteProblem, findAllProblems, findProblemById, updateProblem } from "../repository/problem.repo.js";


export const MakeProblem=async (data: CreateProblemDTO)=> {
    try{
  return await createProblem(data);
    }
    catch(e){
        console.error("fail to create problem", e)
        throw e;
    }
}

// FIND ALL 
export const FindTotalProblems=async()=> {
    try{
     return await findAllProblems();
    }
    catch(e){
        console.error("fail to find all problem", e)
        throw e;
    }    
}

// FIND BY ID
export const FindProblem=async(id:string)=> {
    try{
     return await findProblemById(id);
    }
    catch(e){
        console.error("fail to find problem by id", e)
        throw e;        
    }
}

// UPDATE 
export const EditProblem=async( id: string,data: Partial<CreateProblemDTO>)=> {
    try{
    return await updateProblem(id,data)
    }
    catch(e){
        console.error("fail to update problem by id", e)
        throw e;         
    }
   
}

// DELETE
export const RemoveProblem=async(id :string)=> {
    try{
     return await deleteProblem(id);
    }
    catch(e){
        console.error("fail to detete problem by id", e)
        throw e;         
    }    
}