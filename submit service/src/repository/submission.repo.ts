import type { CreateSubmissionDTO } from "../dto/submit.dto.js";
import { Submission } from "../model/submit.model.js";


export const createsubmit=async(data:CreateSubmissionDTO)=>{
    try{
    return await Submission.create(data);
    }
    catch(e){
        return e
    }
} 

export const findallsubmission=async()=>{
    try{
    return await Submission.find();
    }
    catch(e){
        return e
    }
} 

export const updatesubmission_status=async(id:string,status:string)=>{
    try{
    const updatedresult = await Submission.findByIdAndUpdate(
      id,
       { $set: { status: status } },
          { 
          returnDocument: 'after',
          runValidators: true      
           }
            );
        return updatedresult;    
    }
    catch(e){
        return e
    }
} 
