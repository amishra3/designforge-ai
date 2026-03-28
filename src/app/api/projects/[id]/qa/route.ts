import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzeCode } from "@/lib/qa";
import { GeneratedFile } from "@/types";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json().catch(() => ({}));
    const { runId } = body;

    const run = runId
      ? await prisma.generationRun.findUnique({ where: { id: runId } })
      : await prisma.generationRun.findFirst({
          where: { projectId: params.id, status: "completed" },
          orderBy: { createdAt: "desc" },
        });

    if (!run) {
      return NextResponse.json({ error: "No completed generation run found" }, { status: 404 });
    }

    if (!run.generatedFiles) {
      return NextResponse.json({ error: "No generated files to analyze" }, { status: 400 });
    }

    const generatedFiles: GeneratedFile[] = JSON.parse(run.generatedFiles);
    const qaReport = analyzeCode(generatedFiles);

    await prisma.generationRun.update({
      where: { id: run.id },
      data: { qaReport: JSON.stringify(qaReport) },
    });

    return NextResponse.json({ runId: run.id, qaReport });
  } catch (error) {
    console.error("QA analysis error:", error);
    return NextResponse.json({ error: "Failed to run QA analysis" }, { status: 500 });
  }
}
