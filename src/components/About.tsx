"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";

export default function About() {
  const [about, setAbout] = useState("");

  useEffect(() => {
    fetch("/api/personal")
      .then((r) => r.json())
      .then((d) => {
        if (d?.about) setAbout(d.about);
      })
      .catch(() => {});
  }, []);

  const paragraphs = about ? about.split("\n\n") : [];

  if (paragraphs.length === 0) return null;

  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <SectionHeading>About Me</SectionHeading>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="space-y-5 text-muted-foreground leading-relaxed text-base md:text-lg"
        >
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
