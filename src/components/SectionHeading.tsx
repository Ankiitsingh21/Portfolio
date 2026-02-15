"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  children: React.ReactNode;
}

export default function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5 }}
      className="text-3xl md:text-4xl font-bold text-center mb-12"
    >
      {children}
      <span className="block mx-auto mt-3 h-1 w-16 rounded-full bg-accent" />
    </motion.h2>
  );
}
