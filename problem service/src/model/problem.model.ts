import mongoose, { Schema, Document } from 'mongoose';

export interface Itestcase {
  input: string;
  output: string;
}

export interface Iproblem extends Document {
  name: string;
  description: string;
  category: 'easy' | 'medium' | 'hard';   
  testcase: Itestcase[];
}

const testcaseSchema = new Schema<Itestcase>(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
  },
  { _id: false } 
);

const problemSchema = new Schema<Iproblem>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    testcase: {
      type: [testcaseSchema],
      required: true,
      validate: {
        validator: (v: Itestcase[]) => v.length > 0,
        message: 'At least one testcase is required',
      },
    },
  },
  { timestamps: true }
);

export const Problem = mongoose.model<Iproblem>('Problem', problemSchema);