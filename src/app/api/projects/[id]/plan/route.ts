import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAIProvider } from "@/lib/ai";
import { buildPlanPrompt } from "@/lib/prompts";
import { generateText } from "ai";
import { Project, DesignTokens, ComponentCandidate, ContextFile } from "@/types";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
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

    const latestDesign = project.designInputs[0];
    const tokens: DesignTokens = latestDesign?.parsedTokens
      ? JSON.parse(latestDesign.parsedTokens)
      : { colors: [], typography: [], spacing: [], borderRadius: [], shadows: [] };

    const components: ComponentCandidate[] = latestDesign?.componentCandidates
      ? JSON.parse(latestDesign.componentCandidates)
      : [];

    const contextFiles: ContextFile[] = project.contextFiles.map((f) => ({
      id: f.id,
      projectId: f.projectId,
      filename: f.filename,
      content: f.content,
      fileType: f.fileType,
      createdAt: f.createdAt.toISOString(),
    }));

    const run = await prisma.generationRun.create({
      data: { projectId: params.id, status: "planning" },
    });

    const projectData: Project = {
      id: project.id,
      name: project.name,
      description: project.description,
      outputType: project.outputType as Project["outputType"],
      targetFramework: project.targetFramework as Project["targetFramework"],
      cssStrategy: project.cssStrategy as Project["cssStrategy"],
      aiProvider: project.aiProvider as Project["aiProvider"],
      aiApiKey: project.aiApiKey,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };

    try {
      const model = createAIProvider(project.aiProvider, project.aiApiKey || undefined);
      const prompt = buildPlanPrompt(projectData, tokens, components, contextFiles);
      const { text } = await generateText({ model, prompt });

      let plan;
      try {
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        plan = JSON.parse(cleaned);
      } catch {
        plan = generateFallbackPlan(project.targetFramework, components);
      }

      await prisma.generationRun.update({
        where: { id: run.id },
        data: { implementationPlan: JSON.stringify(plan), status: "pending" },
      });
      return NextResponse.json({ runId: run.id, plan });
    } catch (aiError) {
      const fallbackPlan = generateFallbackPlan(project.targetFramework, components);
      await prisma.generationRun.update({
        where: { id: run.id },
        data: { implementationPlan: JSON.stringify(fallbackPlan), status: "pending" },
      });
      return NextResponse.json({
        runId: run.id,
        plan: fallbackPlan,
        warning: `AI failed (${aiError instanceof Error ? aiError.message : "unknown"}), using fallback`,
      });
    }
  } catch (error) {
    console.error("Plan generation error:", error);
    return NextResponse.json({ error: "Failed to generate plan" }, { status: 500 });
  }
}

function generateFallbackPlan(framework: string, components: ComponentCandidate[]) {
  const ext = ["react", "nextjs", "vue", "angular", "webcomponents"].includes(framework) ? "tsx" : "html";
  const items = components.slice(0, 8).map((c, i) => ({
    name: c.name.replace(/\s+/g, ""),
    type: i === 0 ? "layout" : "component",
    isReuse: c.reusable || false,
    confidence: 75,
    description: `${c.type} component from Figma design`,
    filepath: `src/components/${c.name.replace(/\s+/g, "")}.${ext}`,
  }));
  if (items.length === 0) {
    items.push(
      { name: "Header", type: "layout", isReuse: true, confidence: 85, description: "Page header", filepath: `src/components/Header.${ext}` },
      { name: "HeroSection", type: "component", isReuse: false, confidence: 80, description: "Hero section", filepath: `src/components/HeroSection.${ext}` },
      { name: "Footer", type: "layout", isReuse: true, confidence: 85, description: "Page footer", filepath: `src/components/Footer.${ext}` }
    );
  }
  return {
    components: items,
    fileStructure: [{ name: "src", path: "src", type: "directory" }],
    designTokens: ["colors", "typography", "spacing"],
    ambiguities: ["Responsive breakpoints not defined"],
    estimatedFiles: items.length + 2,
  };
}
