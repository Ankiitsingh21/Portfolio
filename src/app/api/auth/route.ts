import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { AdminConfig } from "@/lib/models";
import { getAdminPassword, verifyAuth, unauthorized } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  const stored = await getAdminPassword();

  if (password !== stored) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  return NextResponse.json({ authenticated: true });
}

export async function GET(req: NextRequest) {
  const valid = await verifyAuth(req);
  return NextResponse.json({ authenticated: valid });
}

export async function PUT(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const { currentPassword, newPassword } = await req.json();
  const stored = await getAdminPassword();

  if (currentPassword !== stored) {
    return NextResponse.json(
      { error: "Current password is wrong" },
      { status: 400 },
    );
  }

  if (!newPassword || newPassword.length < 4) {
    return NextResponse.json(
      { error: "New password too short" },
      { status: 400 },
    );
  }

  await dbConnect();
  await AdminConfig.findOneAndUpdate(
    {},
    { password: newPassword },
    { upsert: true },
  );

  return NextResponse.json({ success: true });
}
