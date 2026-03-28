import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const FILE_TYPE_MAP: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  css: "css",
  scss: "scss",
  html: "html",
  json: "json",
  md: "markdown",
};

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const files = await prisma.contextFile.findMany({
      where: { projectId: params.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(files);
  } catch (error) {
    console.error("Failed to fetch context files:", error);
    return NextResponse.json({ error: "Failed to fetch context files" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { filename, content, fileType, instructions } = body;

    if (!filename || !content) {
      return NextResponse.json({ error: "Filename and content are required" }, { status: 400 });
    }

    const ext = filename.split(".").pop()?.toLowerCase() || "";
    const resolvedFileType = fileType || FILE_TYPE_MAP[ext] || "text";

    const file = await prisma.contextFile.create({
      data: {
        projectId: params.id,
        filename,
        content,
        fileType: resolvedFileType,
      },
    });

    // If instructions provided, save as a special context file
    if (instructions?.trim()) {
      await prisma.contextFile.create({
        data: {
          projectId: params.id,
          filename: "_instructions.md",
          content: instructions.trim(),
          fileType: "markdown",
        },
      });
    }

    return NextResponse.json(file, { status: 201 });
  } catch (error) {
    console.error("Failed to create context file:", error);
    return NextResponse.json({ error: "Failed to create context file" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get("fileId");

    if (fileId) {
      await prisma.contextFile.delete({ where: { id: fileId, projectId: params.id } });
    } else {
      await prisma.contextFile.deleteMany({ where: { projectId: params.id } });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete context file:", error);
    return NextResponse.json({ error: "Failed to delete context file" }, { status: 500 });
  }
}
