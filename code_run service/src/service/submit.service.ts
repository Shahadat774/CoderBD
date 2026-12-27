import {runContainer} from "../docker/create_container.js";
import { pullImage } from "../docker/pull.dockerimage.js";

export const Runcode_in_container=async()=>{
    try{
    await pullImage('python:3.12-alpine');
    
    const result= await runContainer(`age = int(input())\nfor i in range(age):\n    print(i)`);
    console.log(result.stdout)
    }
    catch(e){
      console.error(e)  ;
    }
}