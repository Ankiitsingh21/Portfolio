import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Skill } from "@/lib/models";
import { verifyAuth, unauthorized } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const skills = await Skill.find().lean();
  return NextResponse.json(skills);
}

export async function POST(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const body = await req.json();
  const { name, category } = body;

  if (!name || !category) {
    return NextResponse.json(
      { error: "Name and category required" },
      { status: 400 },
    );
  }

  await dbConnect();
  const skill = await Skill.create({ name, category });
  return NextResponse.json(skill, { status: 201 });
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
  await Skill.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
