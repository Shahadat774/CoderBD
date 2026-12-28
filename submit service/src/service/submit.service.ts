

import { Findproblem } from "../api/get_problem.api.js";
import { submissionQueue } from "../config/redis.config.js";
import type { CreateSubmissionDTO } from "../dto/submit.dto.js";
import { createsubmit } from "../repository/submission.repo.js";

export const CreateProblemSubmit=async(data:CreateSubmissionDTO)=>{
    try{
     const problem:any=await Findproblem(data.problemId)  ;
    
     if(problem.data) {
        const result=await createsubmit(data);
        const submitdata={
            problem:problem.data.testcase,
            language:data.language,
            code:data.code
        }
        await submissionQueue.add('code',{data:submitdata},{
             attempts: 3,
             backoff: { type: 'exponential', delay: 1000 },            
        })
        
      return result;
     }
     else{
        return("problem not found");
     }
    }
    catch(e){
        return e;
    }
}