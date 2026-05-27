import { Types } from "mongoose";

export interface AuthPayload {
  id: string;
  email: string;
  role: "freelancer" | "client" | "both";
}

// Extend Express Request to carry the authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export type Role = "freelancer" | "client" | "both";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type Complexity = "Low" | "Medium" | "High";
export type ProjectType = "Fixed" | "Hourly";
export type ContractStatus = "Active" | "Completed" | "Cancelled";
export type ProposalStatus = "Pending" | "Accepted" | "Rejected";
export type TxType = "Payment" | "Withdrawal" | "Commission" | "Subscription";
export type TxStatus = "Completed" | "Processing" | "Failed";
export type ChallengeStatus = "active" | "ended";
export type MentorshipStatus = "open" | "booked" | "completed" | "cancelled";
