import mongoose, { Schema, Document, Types } from 'mongoose';

export type SubmissionLanguage = 'py' | 'cpp';
export type SubmissionStatus = 'running' | 'accepted' | 'wrong_answer';

export interface Isubmission extends Document {
  problemId: Types.ObjectId;
  language: SubmissionLanguage;
  code: string;
  status: SubmissionStatus;
  createdAt: Date;
  updatedAt: Date;
}

const submissionSchema = new Schema<Isubmission>(
  {
    problemId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    language: {
      type: String,
      enum: ['py', 'cpp'],
      required: true,
    },
    code: {
      type: String,
      required: true,
      maxlength: 100_000, // ~100KB guard
    },
    status: {
      type: String,
      enum: ['running', 'accepted', 'wrong_answer'],
      required: true,
      default: 'running',
    },
  },
  { timestamps: true }
);

export const Submission = mongoose.model<Isubmission>(
  'Submit',
  submissionSchema
);