import { Project, DesignTokens, ComponentCandidate, ContextFile, GeneratedFile, ImplementationPlan } from "@/types";

export function buildPlanPrompt(
  project: Project,
  tokens: DesignTokens,
  components: ComponentCandidate[],
  contextFiles: ContextFile[]
): string {
  const frameworkLabel: Record<string, string> = {
    react: "React",
    nextjs: "Next.js 14 (App Router)",
    vue: "Vue 3",
    angular: "Angular",
    html: "Plain HTML/CSS/JS",
    webcomponents: "Web Components",
    "html-email": "Responsive HTML Email",
    mjml: "MJML Email",
  };

  const cssLabel: Record<string, string> = {
    tailwind: "Tailwind CSS",
    cssmodules: "CSS Modules",
    scss: "SCSS",
    "styled-components": "styled-components",
    vanilla: "Vanilla CSS",
  };

  return `You are an expert front-end architect. Analyze the following Figma design data and produce an implementation plan.

## Project
- Name: ${project.name}
- Output type: ${project.outputType === "web" ? "Web Application" : "Email Template"}
- Target framework: ${frameworkLabel[project.targetFramework] || project.targetFramework}
- CSS strategy: ${cssLabel[project.cssStrategy] || project.cssStrategy}

## Design Tokens Extracted
Colors (${tokens.colors.length}):
${tokens.colors.map((c) => `- ${c.name}: ${c.value}${c.usage ? ` (used in: ${c.usage})` : ""}`).join("\n")}

Typography (${tokens.typography.length}):
${tokens.typography.map((t) => `- ${t.name}: ${t.fontFamily} ${t.fontSize} ${t.fontWeight}`).join("\n")}

Spacing tokens: ${tokens.spacing.map((s) => s.value).join(", ")}

## Component Candidates (${components.length})
${components.slice(0, 30).map((c) => `- ${c.name} (${c.type})${c.reusable ? " [REUSABLE]" : ""}`).join("\n")}

## Context Files
${contextFiles.length === 0 ? "None provided." : contextFiles.map((f) => `- ${f.filename} (${f.fileType})`).join("\n")}

## Your Task
Produce a JSON implementation plan with this exact structure:
{
  "components": [
    {
      "name": "ComponentName",
      "type": "page|layout|component|utility",
      "isReuse": false,
      "confidence": 90,
      "description": "Brief description of what this does",
      "filepath": "src/components/ComponentName.tsx"
    }
  ],
  "fileStructure": [
    {
      "name": "src",
      "path": "src",
      "type": "directory",
      "children": [...]
    }
  ],
  "designTokens": ["List of design token names to extract"],
  "ambiguities": ["Any unclear aspects that need clarification"],
  "estimatedFiles": 12
}

Return ONLY valid JSON, no markdown, no explanation.`;
}

export function buildCodePrompt(
  project: Project,
  plan: ImplementationPlan,
  contextFiles: ContextFile[],
  componentName: string
): string {
  const frameworkLabel: Record<string, string> = {
    react: "React (with hooks, functional components)",
    nextjs: "Next.js 14 with App Router",
    vue: "Vue 3 with Composition API",
    angular: "Angular 17 with standalone components",
    html: "Semantic HTML5 with vanilla JS",
    webcomponents: "Native Web Components (Custom Elements)",
    "html-email": "Responsive HTML Email (table-based, inline styles)",
    mjml: "MJML markup",
  };

  const cssInstructions: Record<string, string> = {
    tailwind: "Use Tailwind CSS utility classes for all styling.",
    cssmodules: "Use CSS Modules (import styles from './Component.module.css').",
    scss: "Use SCSS with BEM naming convention.",
    "styled-components": "Use styled-components for all styling.",
    vanilla: "Use vanilla CSS with custom properties (CSS variables).",
  };

  const contextContent = contextFiles.slice(0, 3).map(f =>
    `### ${f.filename}\n\`\`\`\n${f.content.slice(0, 500)}\n\`\`\``
  ).join("\n");

  return `You are a senior front-end engineer. Generate production-quality ${frameworkLabel[project.targetFramework]} code.

## Rules
- ${cssInstructions[project.cssStrategy]}
- Use TypeScript with strict types (no any)
- Write accessible, semantic HTML
- Handle loading and error states
- Add proper aria attributes
- Make components responsive
- No placeholder comments like "// TODO" or "// implement later"
- Each file must be complete and ready to use

## Component to Generate: ${componentName}

## Implementation Plan
${plan.components.map(c => `- ${c.name}: ${c.description} (${c.filepath})`).join("\n")}

## Reference Code Context
${contextContent || "No reference code provided."}

Generate the complete code for: ${componentName}
Include all imports. Return the file content only, no explanation.`;
}

export function buildFullGenerationPrompt(
  project: Project,
  plan: ImplementationPlan,
  tokens: DesignTokens,
  contextFiles: ContextFile[]
): string {
  const frameworkLabel: Record<string, string> = {
    react: "React 18 with TypeScript",
    nextjs: "Next.js 14 App Router with TypeScript",
    vue: "Vue 3 with TypeScript and Composition API",
    angular: "Angular 17 with TypeScript",
    html: "Plain HTML5, CSS3, and vanilla JavaScript",
    webcomponents: "Native Web Components with TypeScript",
    "html-email": "Responsive HTML Email",
    mjml: "MJML Email Template",
  };

  const cssInstructions: Record<string, string> = {
    tailwind: "Tailwind CSS v3 utility classes",
    cssmodules: "CSS Modules",
    scss: "SCSS with BEM methodology",
    "styled-components": "styled-components v6",
    vanilla: "Vanilla CSS with custom properties",
  };

  return `You are a senior front-end architect generating production-ready ${frameworkLabel[project.targetFramework]} code from a Figma design.

## Project: ${project.name}
- Framework: ${frameworkLabel[project.targetFramework]}
- CSS: ${cssInstructions[project.cssStrategy]}
- Output type: ${project.outputType}

## Design System Tokens
Colors: ${tokens.colors.map(c => `${c.name}=${c.value}`).join(", ")}
Typography: ${tokens.typography.map(t => `${t.name}(${t.fontSize}/${t.fontWeight})`).join(", ")}
Spacing: ${tokens.spacing.map(s => s.value).join(", ")}

## Implementation Plan
Components to build:
${plan.components.map(c => `- ${c.name} (${c.type}): ${c.description} → ${c.filepath}`).join("\n")}

## Context
${contextFiles.length > 0 ? contextFiles.map(f => `${f.filename}:\n${f.content.slice(0, 300)}`).join("\n---\n") : "No reference code provided."}

## Requirements
Generate complete, production-ready code for ALL components listed above. For each file:
1. Use proper TypeScript types
2. Include all necessary imports
3. Implement accessibility (aria labels, semantic HTML, keyboard nav)
4. Handle responsive layouts
5. Add proper error boundaries where needed
6. No TODOs, no placeholders — everything must work

Format your response as a JSON array:
[
  {
    "path": "src/components/Header.tsx",
    "language": "typescript",
    "content": "// complete file content here"
  }
]

Return ONLY valid JSON.`;
}

export function buildQAPrompt(
  project: Project,
  generatedFiles: GeneratedFile[]
): string {
  const filesSummary = generatedFiles.slice(0, 10).map(f =>
    `### ${f.path}\n\`\`\`${f.language}\n${f.content.slice(0, 800)}\n\`\`\``
  ).join("\n\n");

  return `You are a front-end QA engineer. Analyze the following generated ${project.targetFramework} code and produce a QA report.

## Files to Review
${filesSummary}

## QA Dimensions
Check for:
1. Accessibility: alt tags, aria labels, roles, keyboard navigation, color contrast
2. Code quality: no hardcoded colors, no inline styles (unless email), no duplicated logic
3. Responsiveness: breakpoints covered, no fixed widths that break mobile
4. Maintainability: proper component abstraction, naming consistency
5. Security: no dangerouslySetInnerHTML without sanitization, no eval()
6. Performance: no unnecessary re-renders, lazy loading where appropriate

Return a JSON QA report:
{
  "overallScore": 85,
  "accessibilityScore": 80,
  "codeQualityScore": 90,
  "responsiveScore": 85,
  "passed": true,
  "checks": [
    {
      "name": "Alt text on images",
      "passed": true,
      "message": "All images have alt attributes",
      "severity": "error"
    }
  ],
  "warnings": ["Consider adding focus-visible styles for keyboard users"]
}

Return ONLY valid JSON.`;
}
