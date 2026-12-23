import type { Itestcase } from "../model/problem.model.js";

export interface CreateProblemDTO {
  name: string;
  description: string;
  category: 'easy' | 'medium' | 'hard';
  testcase: Itestcase[];
}