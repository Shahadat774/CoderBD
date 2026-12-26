import axios from 'axios';

export const Findproblem=async(id:string)=>{
  try{
    const response = await axios.get(`${process.env.FIND_PROBLEM_API}/${id}`!);
   return response;
  }
  catch(e){
    console.log(e)
    return(e);
  }
} 