import { NextRequest, NextResponse } from "next/server";

type StatEntry = { difficulty: string; count: number };

async function leetcodeCount(username: string): Promise<number> {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({
      query: `query ($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal { acSubmissionNum { difficulty count } }
        }
      }`,
      variables: { username },
    }),
    next: { revalidate: 3600 },
  });
  if (!res.ok) return 0;
  const data = await res.json();
  const stats: StatEntry[] | undefined =
    data?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  return stats?.find((s) => s.difficulty === "All")?.count ?? 0;
}

async function leetcodeDetailed(username: string) {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({
      query: `query ($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal { acSubmissionNum { difficulty count } }
        }
      }`,
      variables: { username },
    }),
    next: { revalidate: 3600 },
  });
  if (!res.ok) return { totalSolved: 0, easy: 0, medium: 0, hard: 0 };
  const data = await res.json();
  const stats: StatEntry[] | undefined =
    data?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  const find = (d: string) =>
    stats?.find((s) => s.difficulty === d)?.count ?? 0;
  return {
    totalSolved: find("All"),
    easy: find("Easy"),
    medium: find("Medium"),
    hard: find("Hard"),
  };
}

async function codeforcesCount(username: string): Promise<number> {
  try {
    const res = await fetch(
      `https://codeforces.com/api/user.status?handle=${username}&from=1&count=100000`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return 0;
    const data = await res.json();
    if (data.status !== "OK") return 0;
    const accepted = new Set<string>();
    for (const sub of data.result) {
      if (sub.verdict === "OK") {
        accepted.add(`${sub.problem.contestId}-${sub.problem.index}`);
      }
    }
    return accepted.size;
  } catch {
    return 0;
  }
}

async function gfgCount(username: string): Promise<number> {
  try {
    const res = await fetch(
      `https://www.geeksforgeeks.org/api/user-profile/?username=${username}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return 0;
    const data = await res.json();
    return parseInt(data.total_problems_solved || "0", 10);
  } catch {
    return 0;
  }
}

async function codechefCount(username: string): Promise<number> {
  try {
    const res = await fetch(
      `https://www.codechef.com/api/codechef/users/${username}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return 0;
    const data = await res.json();
    return data?.fully_solved?.count ?? 0;
  } catch {
    return 0;
  }
}

async function atcoderCount(username: string): Promise<number> {
  try {
    const res = await fetch(
      `https://kenkoooo.com/atcoder/atcoder-api/v3/user/ac_count?user=${username}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return 0;
    const data = await res.json();
    return typeof data === "number" ? data : (data?.count ?? 0);
  } catch {
    return 0;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const platform = (searchParams.get("platform") || "").toLowerCase();
  const username = searchParams.get("username") || "";
  const detailed = searchParams.get("detailed") === "true";

  if (!platform || !username) {
    return NextResponse.json(
      { error: "platform and username required" },
      { status: 400 },
    );
  }

  if (platform === "leetcode" && detailed) {
    const stats = await leetcodeDetailed(username);
    return NextResponse.json(stats);
  }

  let count = 0;

  switch (platform) {
    case "leetcode":
      count = await leetcodeCount(username);
      break;
    case "codeforces":
      count = await codeforcesCount(username);
      break;
    case "geeksforgeeks":
      count = await gfgCount(username);
      break;
    case "codechef":
      count = await codechefCount(username);
      break;
    case "atcoder":
      count = await atcoderCount(username);
      break;
    default:
      count = 0;
  }

  return NextResponse.json({ platform, username, totalSolved: count });
}
