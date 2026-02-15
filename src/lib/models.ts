import mongoose, { Schema, models, model } from "mongoose";

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    tags: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const PlatformSchema = new Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true },
    profileUrl: { type: String, required: true },
    manualCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const SkillSchema = new Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
});

const PersonalInfoSchema = new Schema({
  name: { type: String, required: true },
  headline: { type: String, default: "" },
  about: { type: String, default: "" },
  email: { type: String, default: "" },
  phone: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  github: { type: String, default: "" },
  resume: { type: String, default: "" },
});

const AdminConfigSchema = new Schema({
  password: { type: String, required: true },
});

export const Project = models.Project || model("Project", ProjectSchema);
export const Platform = models.Platform || model("Platform", PlatformSchema);
export const Skill = models.Skill || model("Skill", SkillSchema);
export const PersonalInfo =
  models.PersonalInfo || model("PersonalInfo", PersonalInfoSchema);
export const AdminConfig =
  models.AdminConfig || model("AdminConfig", AdminConfigSchema);
