export type SubmissionLanguage = 'py' | 'cpp';
export type SubmissionStatus = 'running' | 'accepted' | 'wrong_answer';

export type CreateSubmissionDTO ={
  problemId: string;
  language: SubmissionLanguage;
  code: string;
}
