import { Schema, model, Document, Types } from "mongoose";

export interface IComment {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  body: string;
  createdAt: Date;
}

export interface ICommunityPost extends Document {
  user: Types.ObjectId;
  body: string;
  likes: Types.ObjectId[];
  tags: string[];
  comments: IComment[];
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const communityPostSchema = new Schema<ICommunityPost>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: String }],
    comments: [commentSchema],
  },
  { timestamps: true }
);

communityPostSchema.index({ createdAt: -1 });
communityPostSchema.index({ user: 1 });

export const CommunityPost = model<ICommunityPost>("CommunityPost", communityPostSchema);
