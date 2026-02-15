import { NextRequest, NextResponse } from "next/server";
import dbConnect from "./mongodb";
import { AdminConfig } from "./models";

export async function getAdminPassword(): Promise<string> {
  await dbConnect();
  const config = await AdminConfig.findOne();
  return config?.password || process.env.ADMIN_PASSWORD || "admin";
}

export async function verifyAuth(req: NextRequest): Promise<boolean> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return false;
  const password = await getAdminPassword();
  return token === password;
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
