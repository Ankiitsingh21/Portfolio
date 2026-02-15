import { NextRequest, NextResponse } from "next/server";

const LEETCODE_API = "https://leetcode.com/graphql";

const query = `
  query userProblemsSolved($username: String!) {
    matchedUser(username: $username) {
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

type StatEntry = { difficulty: string; count: number };

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username") || "ankiitsingh21";

  try {
    const res = await fetch(LEETCODE_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query,
        variables: { username },
      }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) throw new Error(`LeetCode responded with ${res.status}`);

    const data = await res.json();
    const stats: StatEntry[] | undefined =
      data?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;

    if (!stats) throw new Error("Failed to parse LeetCode response");

    const find = (d: string) =>
      stats.find((s) => s.difficulty === d)?.count ?? 0;

    return NextResponse.json({
      totalSolved: find("All"),
      easy: find("Easy"),
      medium: find("Medium"),
      hard: find("Hard"),
      username,
    });
  } catch (err) {
    console.error("LeetCode fetch failed:", err);
    return NextResponse.json(
      { totalSolved: 0, easy: 0, medium: 0, hard: 0, username, fallback: true },
      { status: 200 },
    );
  }
}
