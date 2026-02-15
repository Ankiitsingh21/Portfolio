import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import {
  Project,
  Platform,
  Skill,
  PersonalInfo,
  AdminConfig,
} from "@/lib/models";

export async function POST() {
  await dbConnect();

  const hasProjects = await Project.countDocuments();
  if (hasProjects === 0) {
    await Project.insertMany([
      {
        title: "Vibe",
        description:
          "An AI-powered coding assistant that helps developers write, debug, and understand code faster with intelligent suggestions and real-time collaboration features.",
        liveUrl: "https://vibe-puce-ten.vercel.app/",
        repoUrl: "https://github.com/Ankiitsingh21/Vibe",
        tags: ["AI", "Next.js", "TypeScript"],
        order: 0,
      },
      {
        title: "Discord Clone",
        description:
          "A full-stack real-time chat application featuring servers, channels, direct messaging, video calls, and member management — mirroring the core Discord experience.",
        liveUrl: "https://discord-one-wine.vercel.app/landing",
        repoUrl: "https://github.com/Ankiitsingh21/Discord",
        tags: ["Next.js", "Prisma", "Socket.io", "TypeScript"],
        order: 1,
      },
      {
        title: "Sommaire",
        description:
          "A full-stack web application designed to streamline content management and provide users with a clean, efficient, and modern workflow.",
        liveUrl: "https://sommaire-eight.vercel.app/",
        repoUrl: "https://github.com/Ankiitsingh21/Sommaire",
        tags: ["Next.js", "TypeScript", "Full-Stack"],
        order: 2,
      },
      {
        title: "Real-Time Poll Rooms",
        description:
          "A live polling application where users can create poll rooms, share links, and see votes update in real time using WebSockets.",
        liveUrl: "https://real-time-poll-rooms-nine.vercel.app/",
        repoUrl: "https://github.com/Ankiitsingh21/real-time-poll-rooms",
        tags: ["React", "Node.js", "Socket.io", "Real-Time"],
        order: 3,
      },
    ]);
  }

  const hasPlatforms = await Platform.countDocuments();
  if (hasPlatforms === 0) {
    await Platform.insertMany([
      {
        name: "LeetCode",
        username: "ankiitsingh21",
        profileUrl: "https://leetcode.com/u/ankiitsingh21/",
        manualCount: 0,
      },
      {
        name: "Codolio",
        username: "ankitsingh21",
        profileUrl: "https://codolio.com/profile/ankitsingh21",
        manualCount: 643,
      },
    ]);
  }

  const hasSkills = await Skill.countDocuments();
  if (hasSkills === 0) {
    await Skill.insertMany([
      { name: "C++", category: "language" },
      { name: "JavaScript", category: "language" },
      { name: "TypeScript", category: "language" },
      { name: "Python", category: "language" },
      { name: "Next.js", category: "framework" },
      { name: "Prisma", category: "framework" },
      { name: "SQL", category: "database" },
      { name: "DSA", category: "other" },
    ]);
  }

  const hasPersonal = await PersonalInfo.countDocuments();
  if (hasPersonal === 0) {
    await PersonalInfo.create({
      name: "Ankit Singh",
      headline: "Final-Year B.Tech CSE Student & Full-Stack Developer",
      about:
        "I'm Ankit Singh, a final-year B.Tech Computer Science student with a passion for building full-stack web applications that solve real problems.\n\nMy core stack revolves around Next.js, TypeScript, and Prisma, but I'm equally comfortable working with Python, C++, and SQL. I love tackling challenging Data Structures & Algorithms problems, which sharpens my problem-solving instincts for real-world engineering.\n\nWhen I'm not coding, you'll find me exploring new technologies, contributing to open-source, or brainstorming the next product idea. I'm currently seeking full-time software engineering opportunities where I can contribute, learn, and grow.",
      email: "ankiitsingh21@gmail.com",
      phone: "9410695320",
      linkedin: "https://www.linkedin.com/in/ankit-singh-a45392267/",
      github: "https://github.com/Ankiitsingh21",
      resume:
        "https://drive.google.com/file/d/1jXX4Li8ibyIYNGK0uEQXn3DcIYBr9Qn2/view?usp=sharing",
    });
  }

  const hasConfig = await AdminConfig.countDocuments();
  if (hasConfig === 0) {
    await AdminConfig.create({
      password: process.env.ADMIN_PASSWORD || "Ankit@#12",
    });
  }

  return NextResponse.json({ message: "Seed complete" });
}
