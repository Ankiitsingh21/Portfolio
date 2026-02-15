import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Project } from "@/lib/models";
import { verifyAuth, unauthorized } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const projects = await Project.find()
    .sort({ order: 1, createdAt: -1 })
    .lean();
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const valid = await verifyAuth(req);
  if (!valid) return unauthorized();

  const body = await req.json();
  const { title, description, liveUrl, repoUrl, tags } = body;

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description required" },
      { status: 400 },
    );
  }

  await dbConnect();
  const project = await Project.create({
    title,
    description,
    liveUrl: liveUrl || "",
    repoUrl: repoUrl || "",
    tags: tags || [],
  });

  return NextResponse.json(project, { status: 201 });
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
  const project = await Project.findByIdAndUpdate(_id, update, { new: true });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(project);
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
  await Project.findByIdAndDelete(id);

  return NextResponse.json({ success: true });
}
