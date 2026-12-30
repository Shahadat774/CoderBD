import axios from 'axios';

export const UpdateSubmitStatus=async(id:string,status:string)=>{
  try{
    const response = await axios.put(process.env.UPDATESTATUSAPI!,{id:id,status:status});
   return response;
  }
  catch(e){
    console.log(e)
    return(e);
  }
} 