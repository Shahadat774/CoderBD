import type { CreateProblemDTO } from '../dto/problem.dto.js';
import { Problem, type Iproblem } from '../model/problem.model.js';

// CREATE
export async function createProblem(data: CreateProblemDTO): Promise<Iproblem> {
  return await Problem.create(data);
}

// FIND ALL 
export async function findAllProblems() {
  return await Problem.find() ;
}

// FIND BY ID
export async function findProblemById(id: string): Promise<Iproblem | null> {
  return await Problem.findById(id);
}

// UPDATE 
export async function updateProblem( id: string,data: Partial<CreateProblemDTO>): Promise<Iproblem | null> {
  return await Problem.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  );
}

// DELETE
export async function deleteProblem(id: string): Promise<Iproblem | null> {
  return await Problem.findByIdAndDelete(id);
}