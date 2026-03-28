import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { GeneratedFile } from "@/types";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const runId = searchParams.get("runId");

    const run = runId
      ? await prisma.generationRun.findUnique({ where: { id: runId } })
      : await prisma.generationRun.findFirst({
          where: { projectId: params.id, status: "completed" },
          orderBy: { createdAt: "desc" },
        });

    if (!run || !run.generatedFiles) {
      return NextResponse.json({ error: "No generated files found" }, { status: 404 });
    }

    const generatedFiles: GeneratedFile[] = JSON.parse(run.generatedFiles);
    const project = await prisma.project.findUnique({ where: { id: params.id } });
    const projectName = project?.name?.replace(/\s+/g, "-").toLowerCase() || "export";

    const exportData = {
      project: projectName,
      generatedAt: new Date().toISOString(),
      files: generatedFiles,
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="designforge-${projectName}.json"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Failed to export files" }, { status: 500 });
  }
}
