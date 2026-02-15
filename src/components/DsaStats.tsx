"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState, useCallback } from "react";
import { Code2, ExternalLink } from "lucide-react";
import SectionHeading from "./SectionHeading";

interface Platform {
  _id: string;
  name: string;
  username: string;
  profileUrl: string;
  manualCount: number;
}

interface DetailedStats {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
}

const apiPlatforms = [
  "leetcode",
  "codeforces",
  "geeksforgeeks",
  "codechef",
  "atcoder",
];

function formatCount(n: number): string {
  if (n <= 1) return "0";
  return `${n - 1}+`;
}

function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView || value === 0) return;
    let start = 0;
    const duration = 2000;
    const increment = value / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

function DifficultyBadge({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${color}`}
    >
      {label}: {count}
    </span>
  );
}

function PlatformCard({
  platform,
  delay,
}: {
  platform: Platform;
  delay: number;
}) {
  const [count, setCount] = useState<number | null>(null);
  const [detailed, setDetailed] = useState<DetailedStats | null>(null);
  const [loading, setLoading] = useState(false);

  const platformKey = platform.name.toLowerCase().replace(/\s+/g, "");
  const hasApi = apiPlatforms.includes(platformKey);
  const isLeetCode = platformKey === "leetcode";

  const fetchStats = useCallback(async () => {
    if (!hasApi) return;
    setLoading(true);
    try {
      if (isLeetCode) {
        const res = await fetch(
          `/api/stats?platform=leetcode&username=${platform.username}&detailed=true`,
        );
        const data = await res.json();
        setDetailed(data);
        setCount(data.totalSolved);
      } else {
        const res = await fetch(
          `/api/stats?platform=${platformKey}&username=${platform.username}`,
        );
        const data = await res.json();
        setCount(data.totalSolved);
      }
    } catch {
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [hasApi, isLeetCode, platform.username, platformKey]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const apiCount = hasApi ? (count ?? 0) : 0;
  const displayCount = apiCount > 0 ? apiCount : platform.manualCount;
  const displayText = formatCount(displayCount);
  const showDifficulty =
    isLeetCode && detailed && detailed.totalSolved > 0 && detailed.easy > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className="relative group flex flex-col items-center text-center p-8 rounded-2xl border border-border bg-card glass-card hover:border-accent/40 transition-all hover:shadow-xl hover:shadow-accent/5"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10 flex flex-col items-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 text-accent mb-4">
          <Code2 size={28} />
        </div>

        <p className="text-4xl md:text-5xl font-bold text-foreground mb-1">
          {loading ? (
            <span className="inline-block w-20 h-10 rounded-lg bg-muted animate-pulse" />
          ) : displayCount > 0 ? (
            <AnimatedCounter value={displayCount - 1} suffix="+" />
          ) : (
            <span className="text-lg text-muted-foreground">—</span>
          )}
        </p>

        <p className="text-sm text-muted-foreground mb-3">{platform.name}</p>

        {showDifficulty && (
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            <DifficultyBadge
              label="Easy"
              count={detailed!.easy}
              color="bg-emerald-500/10 text-emerald-500"
            />
            <DifficultyBadge
              label="Medium"
              count={detailed!.medium}
              color="bg-amber-500/10 text-amber-500"
            />
            <DifficultyBadge
              label="Hard"
              count={detailed!.hard}
              color="bg-red-500/10 text-red-500"
            />
          </div>
        )}

        <a
          href={platform.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline mt-3"
        >
          View Profile
          <ExternalLink size={11} />
        </a>
      </div>
    </motion.div>
  );
}

export default function DsaStats() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/platforms")
      .then((r) => r.json())
      .then(setPlatforms)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || platforms.length === 0) return null;

  return (
    <section id="problem-solving" className="py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <SectionHeading>Problem Solving</SectionHeading>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted-foreground mb-12 text-base md:text-lg max-w-2xl mx-auto"
        >
          I believe strong DSA fundamentals make better engineers. Here&apos;s
          my live progress across competitive programming platforms.
        </motion.p>

        <div
          className={`grid gap-6 ${
            platforms.length === 1
              ? "grid-cols-1 max-w-md mx-auto"
              : platforms.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {platforms.map((p, i) => (
            <PlatformCard key={p._id} platform={p} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}
