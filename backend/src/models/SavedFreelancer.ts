import { Schema, model, Document, Types } from "mongoose";

export interface ISavedFreelancer extends Document {
  client: Types.ObjectId;
  freelancer: Types.ObjectId;
  createdAt: Date;
}

const savedFreelancerSchema = new Schema<ISavedFreelancer>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

savedFreelancerSchema.index({ client: 1, freelancer: 1 }, { unique: true });

export const SavedFreelancer = model<ISavedFreelancer>("SavedFreelancer", savedFreelancerSchema);
