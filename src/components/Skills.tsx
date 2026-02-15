"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";

interface SkillItem {
  _id: string;
  name: string;
  category: string;
}

const categoryColors: Record<string, string> = {
  language: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  framework: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  database: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  other: "bg-amber-500/10 text-amber-500 border-amber-500/20",
};

const dotColors: Record<string, string> = {
  language: "bg-blue-500",
  framework: "bg-purple-500",
  database: "bg-emerald-500",
  other: "bg-amber-500",
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, scale: 0.85 },
  show: { opacity: 1, scale: 1 },
};

export default function Skills() {
  const [skills, setSkills] = useState<SkillItem[]>([]);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then(setSkills)
      .catch(() => {});
  }, []);

  if (skills.length === 0) return null;

  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <section id="skills" className="py-24 px-6 section-alt">
      <div className="max-w-4xl mx-auto">
        <SectionHeading>Skills</SectionHeading>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="flex flex-wrap justify-center gap-3"
        >
          {skills.map((skill) => (
            <motion.span
              key={skill._id}
              variants={item}
              whileHover={{ scale: 1.08, y: -2 }}
              className={`px-5 py-2.5 rounded-full text-sm font-medium border cursor-default transition-shadow hover:shadow-md ${
                categoryColors[skill.category] || categoryColors.other
              }`}
            >
              {skill.name}
            </motion.span>
          ))}
        </motion.div>

        <div className="flex flex-wrap justify-center gap-6 mt-10 text-xs text-muted-foreground">
          {categories.map((cat) => (
            <span key={cat} className="flex items-center gap-1.5 capitalize">
              <span
                className={`w-2 h-2 rounded-full ${dotColors[cat] || dotColors.other}`}
              />
              {cat}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
