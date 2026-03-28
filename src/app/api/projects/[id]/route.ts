import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        designInputs: { orderBy: { createdAt: "desc" }, take: 1 },
        contextFiles: { orderBy: { createdAt: "desc" } },
        generationRuns: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Parse JSON fields from DB strings
    const parsed = {
      ...project,
      designInputs: project.designInputs.map(d => ({
        ...d,
        parsedTokens: d.parsedTokens ? JSON.parse(d.parsedTokens) : null,
        componentCandidates: d.componentCandidates ? JSON.parse(d.componentCandidates) : null,
      })),
      generationRuns: project.generationRuns.map(r => ({
        ...r,
        implementationPlan: r.implementationPlan ? JSON.parse(r.implementationPlan) : null,
        generatedFiles: r.generatedFiles ? JSON.parse(r.generatedFiles) : null,
        qaReport: r.qaReport ? JSON.parse(r.qaReport) : null,
      })),
    };

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { name, description, outputType, targetFramework, cssStrategy, aiProvider, aiApiKey } = body;

    const project = await prisma.project.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(outputType && { outputType }),
        ...(targetFramework && { targetFramework }),
        ...(cssStrategy && { cssStrategy }),
        ...(aiProvider && { aiProvider }),
        ...(aiApiKey !== undefined && { aiApiKey: aiApiKey || null }),
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("Failed to update project:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.project.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete project:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
