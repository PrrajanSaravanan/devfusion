import { Schema, model, Document, Types } from "mongoose";

export interface IPortfolio extends Document {
  user: Types.ObjectId;
  title: string;
  description: string;
  image: string;
  tech: string[];
  category: string;
  aiScore: number;
  liveUrl?: string;
  githubUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const portfolioSchema = new Schema<IPortfolio>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    tech: [{ type: String }],
    category: { type: String, default: "Engineering" },
    aiScore: { type: Number, default: 0 },
    liveUrl: String,
    githubUrl: String,
  },
  { timestamps: true }
);

portfolioSchema.index({ user: 1 });

export const Portfolio = model<IPortfolio>("Portfolio", portfolioSchema);
