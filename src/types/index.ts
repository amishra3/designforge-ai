export type OutputType = "web" | "email";

export type TargetFramework =
  | "react"
  | "nextjs"
  | "vue"
  | "angular"
  | "html"
  | "webcomponents"
  | "html-email"
  | "mjml";

export type CssStrategy =
  | "tailwind"
  | "cssmodules"
  | "scss"
  | "styled-components"
  | "vanilla";

export type AiProvider = "openai" | "anthropic";

export type DesignMethod = "url" | "json" | "screenshot";

export type GenerationStatus =
  | "pending"
  | "planning"
  | "generating"
  | "completed"
  | "failed";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  outputType: OutputType;
  targetFramework: TargetFramework;
  cssStrategy: CssStrategy;
  aiProvider: AiProvider;
  aiApiKey: string | null;
  designInputs?: DesignInput[];
  contextFiles?: ContextFile[];
  generationRuns?: GenerationRun[];
}

export interface DesignInput {
  id: string;
  projectId: string;
  createdAt: string | Date;
  method: DesignMethod;
  figmaUrl: string | null;
  figmaToken: string | null;
  rawJson: string | null;
  screenshotPath: string | null;
  parsedTokens: DesignTokens | null;
  componentCandidates: ComponentCandidate[] | null;
}

export interface DesignTokens {
  colors: ColorToken[];
  typography: TypographyToken[];
  spacing: SpacingToken[];
  borderRadius: BorderRadiusToken[];
  shadows: ShadowToken[];
}

export interface ColorToken {
  name: string;
  value: string;
  usage?: string;
}

export interface TypographyToken {
  name: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string | number;
  lineHeight?: string;
  letterSpacing?: string;
}

export interface SpacingToken {
  name: string;
  value: string;
}

export interface BorderRadiusToken {
  name: string;
  value: string;
}

export interface ShadowToken {
  name: string;
  value: string;
}

export interface ComponentCandidate {
  id: string;
  name: string;
  type: string;
  bounds?: { x: number; y: number; width: number; height: number };
  children?: string[];
  reusable?: boolean;
}

export interface ContextFile {
  id: string;
  projectId: string;
  createdAt: string | Date;
  filename: string;
  content: string;
  fileType: string;
  instructions?: string | null;
}

export interface GenerationRun {
  id: string;
  projectId: string;
  createdAt: string | Date;
  status: GenerationStatus;
  implementationPlan: ImplementationPlan | null;
  generatedFiles: GeneratedFile[] | null;
  qaReport: QAReport | null;
  errorMessage: string | null;
}

export interface ImplementationPlan {
  components: ComponentPlanItem[];
  fileStructure: FileTreeNode[];
  designTokens: string[];
  ambiguities: string[];
  estimatedFiles: number;
}

export interface ComponentPlanItem {
  name: string;
  type: string;
  isReuse: boolean;
  confidence: number;
  description: string;
  filepath: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileTreeNode[];
}

export interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

export interface QAReport {
  overallScore: number;
  accessibilityScore: number;
  codeQualityScore: number;
  responsiveScore: number;
  checks: QACheck[];
  warnings: string[];
  passed: boolean;
}

export interface QACheck {
  name: string;
  passed: boolean;
  message: string;
  severity: "error" | "warning" | "info";
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
  fills?: FigmaFill[];
  strokes?: FigmaFill[];
  style?: Record<string, unknown>;
  absoluteBoundingBox?: { x: number; y: number; width: number; height: number };
  backgroundColor?: FigmaColor;
  effects?: FigmaEffect[];
}

export interface FigmaFill {
  type: string;
  color?: FigmaColor;
  opacity?: number;
}

export interface FigmaColor {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface FigmaEffect {
  type: string;
  radius?: number;
  color?: FigmaColor;
  offset?: { x: number; y: number };
  spread?: number;
}
