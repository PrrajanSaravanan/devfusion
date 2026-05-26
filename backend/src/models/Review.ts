import { Schema, model, Document, Types } from "mongoose";

export interface IReview extends Document {
  contract: Types.ObjectId;
  reviewer: Types.ObjectId;
  reviewee: Types.ObjectId;
  rating: number;
  comment: string;
  tags: string[];
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    contract:  { type: Schema.Types.ObjectId, ref: "Contract", required: true },
    reviewer:  { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewee:  { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating:    { type: Number, required: true, min: 1, max: 5 },
    comment:   { type: String, default: "" },
    tags:      [{ type: String }],
  },
  { timestamps: true }
);

reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ contract: 1 });

export const Review = model<IReview>("Review", reviewSchema);
