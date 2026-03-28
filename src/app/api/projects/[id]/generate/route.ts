import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAIProvider } from "@/lib/ai";
import { buildFullGenerationPrompt } from "@/lib/prompts";
import { streamText } from "ai";
import { Project, DesignTokens, ContextFile, ImplementationPlan } from "@/types";

export const maxDuration = 300;

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { runId } = body;

    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        designInputs: { orderBy: { createdAt: "desc" }, take: 1 },
        contextFiles: true,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const run = runId
      ? await prisma.generationRun.findUnique({ where: { id: runId } })
      : await prisma.generationRun.findFirst({
          where: { projectId: params.id },
          orderBy: { createdAt: "desc" },
        });

    if (!run) {
      return NextResponse.json({ error: "No generation run found. Generate a plan first." }, { status: 400 });
    }

    const latestDesign = project.designInputs[0];
    const tokens: DesignTokens = latestDesign?.parsedTokens
      ? JSON.parse(latestDesign.parsedTokens)
      : { colors: [], typography: [], spacing: [], borderRadius: [], shadows: [] };

    const plan: ImplementationPlan = run.implementationPlan
      ? JSON.parse(run.implementationPlan)
      : { components: [], fileStructure: [], designTokens: [], ambiguities: [], estimatedFiles: 0 };

    const contextFiles: ContextFile[] = project.contextFiles.map(f => ({
      id: f.id,
      projectId: f.projectId,
      createdAt: f.createdAt.toISOString(),
      filename: f.filename,
      content: f.content,
      fileType: f.fileType,
    }));

    await prisma.generationRun.update({
      where: { id: run.id },
      data: { status: "generating" },
    });

    try {
      const model = createAIProvider(
        project.aiProvider,
        project.aiApiKey || undefined
      );

      const projectData: Project = {
        id: project.id,
        name: project.name,
        description: project.description,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        outputType: project.outputType as Project["outputType"],
        targetFramework: project.targetFramework as Project["targetFramework"],
        cssStrategy: project.cssStrategy as Project["cssStrategy"],
        aiProvider: project.aiProvider as Project["aiProvider"],
        aiApiKey: project.aiApiKey,
      };

      const prompt = buildFullGenerationPrompt(projectData, plan, tokens, contextFiles);

      const result = streamText({
        model,
        prompt,
        onFinish: async ({ text }) => {
          let generatedFiles = [];
          try {
            const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
            generatedFiles = JSON.parse(cleaned);
          } catch {
            generatedFiles = [{
              path: `src/components/GeneratedComponent.${project.targetFramework === "vue" ? "vue" : "tsx"}`,
              language: "typescript",
              content: text,
            }];
          }

          await prisma.generationRun.update({
            where: { id: run.id },
            data: { status: "completed", generatedFiles: JSON.stringify(generatedFiles) },
          });
        },
      });

      return result.toTextStreamResponse();
    } catch (aiError) {
      await prisma.generationRun.update({
        where: { id: run.id },
        data: { status: "failed" },
      });
      throw aiError;
    }
  } catch (error) {
    console.error("Code generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate code" },
      { status: 500 }
    );
  }
}
