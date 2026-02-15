"use client";

import { useState, useEffect } from "react";

export default function Footer() {
  const year = new Date().getFullYear();
  const [name, setName] = useState("Ankit Singh");

  useEffect(() => {
    fetch("/api/personal")
      .then((r) => r.json())
      .then((d) => {
        if (d?.name) setName(d.name);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-border py-8 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>
          &copy; {year}{" "}
          <span className="text-foreground font-medium">{name}</span>. All
          rights reserved.
        </p>
        <p className="text-xs">
          Built with Next.js, Tailwind CSS &amp; Framer Motion
        </p>
      </div>
    </footer>
  );
}
