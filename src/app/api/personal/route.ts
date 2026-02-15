import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { PersonalInfo } from "@/lib/models";
import { verifyAuth, unauthorized } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const info = await PersonalInfo.findOne().lean();
  return NextResponse.json(info || {});
}

export async function PUT(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const body = await req.json();

  await dbConnect();
  const info = await PersonalInfo.findOneAndUpdate({}, body, {
    upsert: true,
    new: true,
  });

  return NextResponse.json(info);
}
