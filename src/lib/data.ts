import "server-only";
import connectMongoDB from "./mongodb";
import { Project, Skill, Platform } from "./models";

export interface ProjectData {
  _id: string;
  title: string;
  description: string;
  liveUrl: string;
  repoUrl: string;
  tags: string[];
  order: number;
}

export interface SkillData {
  _id: string;
  name: string;
  category: string;
}

export interface PlatformData {
  _id: string;
  name: string;
  username: string;
  profileUrl: string;
  manualCount: number;
}

export async function getProjects(): Promise<ProjectData[]> {
  try {
    await connectMongoDB();
    const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(projects));
  } catch {
    return [];
  }
}

export async function getSkills(): Promise<SkillData[]> {
  try {
    await connectMongoDB();
    const skills = await Skill.find().lean();
    return JSON.parse(JSON.stringify(skills));
  } catch {
    return [];
  }
}

export async function getDsaStats(): Promise<PlatformData[]> {
  try {
    await connectMongoDB();
    const platforms = await Platform.find().sort({ createdAt: 1 }).lean();
    return JSON.parse(JSON.stringify(platforms));
  } catch {
    return [];
  }
}