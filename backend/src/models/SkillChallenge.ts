import { Schema, model, Document, Types } from "mongoose";
import type { ChallengeStatus } from "../types/index.js";

export interface ISubmission {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  content: string;
  link: string;
  featured: boolean;
  createdAt: Date;
}

export interface ISkillChallenge extends Document {
  title: string;
  description: string;
  skill: string;
  endsAt: Date;
  status: ChallengeStatus;
  submissions: ISubmission[];
  featuredWinner?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const submissionSchema = new Schema<ISubmission>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, default: "" },
    link: { type: String, default: "" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const skillChallengeSchema = new Schema<ISkillChallenge>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    skill: { type: String, required: true },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "ended"], default: "active" },
    submissions: [submissionSchema],
    featuredWinner: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const SkillChallenge = model<ISkillChallenge>("SkillChallenge", skillChallengeSchema);
