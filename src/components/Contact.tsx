"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, Github, Linkedin, ArrowUpRight } from "lucide-react";
import SectionHeading from "./SectionHeading";

interface Info {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function Contact() {
  const [info, setInfo] = useState<Info | null>(null);

  useEffect(() => {
    fetch("/api/personal")
      .then((r) => r.json())
      .then((d) => {
        if (d?.email) setInfo(d);
      })
      .catch(() => {});
  }, []);

  if (!info) return null;

  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      value: info.email,
      href: `mailto:${info.email}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: info.phone,
      href: `tel:${info.phone}`,
    },
    {
      icon: Github,
      label: "GitHub",
      value: "Ankiitsingh21",
      href: info.github,
    },
    {
      icon: Linkedin,
      label: "LinkedIn",
      value: "Ankit Singh",
      href: info.linkedin,
    },
  ];

  return (
    <section id="contact" className="py-24 px-6 section-alt">
      <div className="max-w-3xl mx-auto">
        <SectionHeading>Get in Touch</SectionHeading>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted-foreground mb-10 text-base md:text-lg"
        >
          I&apos;m actively looking for full-time software engineering roles.
          Whether you have a question or just want to say hi, feel free to reach
          out!
        </motion.p>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {contactItems.map((c) => (
            <motion.a
              key={c.label}
              variants={item}
              href={c.href}
              target={
                c.label === "Email" || c.label === "Phone"
                  ? undefined
                  : "_blank"
              }
              rel="noopener noreferrer"
              className="group flex items-center gap-4 p-5 rounded-xl border border-border bg-card glass-card hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5 transition-all"
            >
              <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-accent/10 text-accent shrink-0 group-hover:scale-110 transition-transform">
                <c.icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">{c.label}</p>
                <p className="text-sm font-medium truncate">{c.value}</p>
              </div>
              <ArrowUpRight
                size={16}
                className="text-muted-foreground group-hover:text-accent transition-colors shrink-0"
              />
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
