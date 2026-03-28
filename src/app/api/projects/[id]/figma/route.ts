import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseFigmaUrl,
  fetchFigmaFile,
  extractDesignTokens,
  extractComponentCandidates,
  processFigmaJson,
} from "@/lib/figma";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { method, figmaUrl, figmaToken, rawJson } = body;

    let tokens;
    let components;
    let designName = "Figma Design";

    if (method === "url") {
      if (!figmaUrl || !figmaToken) {
        return NextResponse.json({ error: "Figma URL and token are required" }, { status: 400 });
      }

      const parsed = parseFigmaUrl(figmaUrl);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid Figma URL" }, { status: 400 });
      }

      const { fileKey } = parsed;
      const figmaFile = await fetchFigmaFile(fileKey, figmaToken);
      designName = figmaFile.name;
      tokens = extractDesignTokens(figmaFile.document);
      components = extractComponentCandidates(figmaFile.document);

    } else if (method === "json") {
      if (!rawJson) {
        return NextResponse.json({ error: "JSON content is required" }, { status: 400 });
      }

      let parsedJson;
      try {
        parsedJson = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
      } catch {
        return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
      }

      const result = await processFigmaJson(parsedJson);
      tokens = result.tokens;
      components = result.components;
      designName = result.name;

    } else if (method === "screenshot") {
      // Screenshot - use placeholder tokens (AI vision would be called here)
      tokens = {
        colors: [
          { name: "primary", value: "#3B82F6" },
          { name: "secondary", value: "#64748B" },
          { name: "background", value: "#FFFFFF" },
          { name: "text", value: "#1E293B" },
        ],
        typography: [
          { name: "heading", fontFamily: "Inter", fontSize: "24px", fontWeight: "700" },
          { name: "body", fontFamily: "Inter", fontSize: "16px", fontWeight: "400" },
        ],
        spacing: [
          { name: "spacing-4", value: "4px" },
          { name: "spacing-8", value: "8px" },
          { name: "spacing-16", value: "16px" },
          { name: "spacing-24", value: "24px" },
        ],
        borderRadius: [],
        shadows: [],
      };
      components = [
        { id: "1", name: "Header", type: "FRAME", reusable: true },
        { id: "2", name: "Hero Section", type: "FRAME", reusable: false },
        { id: "3", name: "Content Area", type: "FRAME", reusable: false },
        { id: "4", name: "Footer", type: "FRAME", reusable: true },
      ];
      designName = "Screenshot Design";
    } else {
      return NextResponse.json({ error: "Invalid method" }, { status: 400 });
    }

    // Upsert design input
    await prisma.designInput.deleteMany({ where: { projectId: params.id } });
    const designInput = await prisma.designInput.create({
      data: {
        projectId: params.id,
        method,
        figmaUrl: figmaUrl || null,
        figmaToken: figmaToken || null,
        rawJson: method === "json" ? JSON.stringify(rawJson) : null,
        parsedTokens: JSON.stringify(tokens),
        componentCandidates: JSON.stringify(components),
      },
    });

    return NextResponse.json({
      id: designInput.id,
      designName,
      tokens,
      components,
      componentCount: components.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process design input";
    console.error("Figma processing error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
