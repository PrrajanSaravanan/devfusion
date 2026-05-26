import { Schema, model, Document, Types } from "mongoose";
import type { ContractStatus } from "../types/index.js";

export interface IContract extends Document {
  project: Types.ObjectId;
  client: Types.ObjectId;
  freelancer: Types.ObjectId;
  projectTitle: string;
  status: ContractStatus;
  budget: string;
  paid: number;
  milestones: number;
  completedMilestones: number;
  deadline: string;
  startDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const contractSchema = new Schema<IContract>(
  {
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    projectTitle: { type: String, required: true },
    status: { type: String, enum: ["Active", "Completed", "Cancelled"], default: "Active" },
    budget: { type: String, required: true },
    paid: { type: Number, default: 0 },
    milestones: { type: Number, default: 1 },
    completedMilestones: { type: Number, default: 0 },
    deadline: { type: String, default: "" },
    startDate: { type: String, default: () => new Date().toISOString().split("T")[0] },
  },
  { timestamps: true }
);

contractSchema.index({ client: 1 });
contractSchema.index({ freelancer: 1 });

export const Contract = model<IContract>("Contract", contractSchema);
