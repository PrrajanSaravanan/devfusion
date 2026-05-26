import { Schema, model, Document, Types } from "mongoose";
import type { Complexity, ProjectType } from "../types/index.js";

export interface IProject extends Document {
  title: string;
  budget: string;
  skills: string[];
  deadline: string;
  proposalsCount: number;
  type: ProjectType;
  description: string;
  category: string;
  complexity: Complexity;
  postedBy: Types.ObjectId;
  featured: boolean;
  status: "open" | "in_progress" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    budget: { type: String, required: true },
    skills: [{ type: String }],
    deadline: { type: String, required: true },
    proposalsCount: { type: Number, default: 0 },
    type: { type: String, enum: ["Fixed", "Hourly"], default: "Fixed" },
    description: { type: String, default: "" },
    category: { type: String, default: "" },
    complexity: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["open", "in_progress", "completed", "cancelled"], default: "open" },
  },
  { timestamps: true }
);

projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ postedBy: 1 });
projectSchema.index({ skills: 1 });

export const Project = model<IProject>("Project", projectSchema);
