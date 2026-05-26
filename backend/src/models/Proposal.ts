import { Schema, model, Document, Types } from "mongoose";
import type { ProposalStatus } from "../types/index.js";

export interface IProposal extends Document {
  project: Types.ObjectId;
  freelancer: Types.ObjectId;
  status: ProposalStatus;
  bid: string;
  timeline: string;
  coverLetter: string;
  deliverables: string[];
  aiScore: number;
  relevance: number;
  clarity: number;
  value: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const proposalSchema = new Schema<IProposal>(
  {
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["Pending", "Accepted", "Rejected"], default: "Pending" },
    bid: { type: String, required: true },
    timeline: { type: String, required: true },
    coverLetter: { type: String, default: "" },
    deliverables: [{ type: String }],
    aiScore: { type: Number, default: 0 },
    relevance: { type: Number, default: 0 },
    clarity: { type: Number, default: 0 },
    value: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

proposalSchema.index({ project: 1 });
proposalSchema.index({ freelancer: 1 });
proposalSchema.index({ project: 1, freelancer: 1 }, { unique: true });

export const Proposal = model<IProposal>("Proposal", proposalSchema);
