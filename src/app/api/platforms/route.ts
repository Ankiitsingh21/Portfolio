import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Platform } from "@/lib/models";
import { verifyAuth, unauthorized } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const platforms = await Platform.find().sort({ createdAt: 1 }).lean();
  return NextResponse.json(platforms);
}

export async function POST(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const body = await req.json();
  const { name, username, profileUrl, manualCount } = body;

  if (!name || !username || !profileUrl) {
    return NextResponse.json(
      { error: "Name, username, and profile URL required" },
      { status: 400 },
    );
  }

  await dbConnect();
  const platform = await Platform.create({
    name,
    username,
    profileUrl,
    manualCount: manualCount || 0,
  });

  return NextResponse.json(platform, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const body = await req.json();
  const { _id, ...update } = body;

  if (!_id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  await dbConnect();
  const platform = await Platform.findByIdAndUpdate(_id, update, { new: true });

  if (!platform) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(platform);
}

export async function DELETE(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  await dbConnect();
  await Platform.findByIdAndDelete(id);

  return NextResponse.json({ success: true });
}
