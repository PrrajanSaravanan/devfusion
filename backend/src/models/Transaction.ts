import { Schema, model, Document, Types } from "mongoose";
import type { TxType, TxStatus } from "../types/index.js";

export interface ITransaction extends Document {
  user: Types.ObjectId;
  type: TxType;
  amount: number;
  project: string;
  description: string;
  status: TxStatus;
  createdAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["Payment", "Withdrawal", "Commission", "Subscription"], required: true },
    amount: { type: Number, required: true },
    project: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["Completed", "Processing", "Failed"], default: "Completed" },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, createdAt: -1 });

export const Transaction = model<ITransaction>("Transaction", transactionSchema);
