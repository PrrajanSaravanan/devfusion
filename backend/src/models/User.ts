import { Schema, model, Document, Types } from "mongoose";
import type { Role, SkillLevel } from "../types/index.js";

export interface ISkill {
  _id: Types.ObjectId;
  name: string;
  level: SkillLevel;
  verified: boolean;
  verifiedDate?: string;
  score?: number;
}

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  title: string;
  avatar: string;
  role: Role;
  rating: number;
  reviews: number;
  hourlyRate: number;
  match: number;
  isVerified: boolean;
  verificationStatus: "none" | "pending" | "verified" | "rejected";
  available: boolean;
  location: string;
  bio: string;
  category: string;
  completedProjects: number;
  responseTime: string;
  topSkills: string[];
  skills: ISkill[];
  isPro: boolean;
  proExpiresAt?: Date;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const skillSchema = new Schema<ISkill>(
  {
    name: { type: String, required: true },
    level: { type: String, enum: ["Beginner", "Intermediate", "Advanced", "Expert"], default: "Intermediate" },
    verified: { type: Boolean, default: false },
    verifiedDate: String,
    score: Number,
  },
  { _id: true }
);

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, default: "" },
    avatar: { type: String, default: "" },
    role: { type: String, enum: ["freelancer", "client", "both"], default: "freelancer" },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0 },
    hourlyRate: { type: Number, default: 0 },
    match: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    verificationStatus: { type: String, enum: ["none", "pending", "verified", "rejected"], default: "none" },
    available: { type: Boolean, default: true },
    location: { type: String, default: "" },
    bio: { type: String, default: "" },
    category: { type: String, default: "" },
    completedProjects: { type: Number, default: 0 },
    responseTime: { type: String, default: "< 4h" },
    topSkills: [{ type: String }],
    skills: [skillSchema],
    isPro: { type: Boolean, default: false },
    proExpiresAt: Date,
    refreshToken: String,
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ role: 1, category: 1 });
userSchema.index({ topSkills: 1 });

export const User = model<IUser>("User", userSchema);
