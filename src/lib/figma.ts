import {
  FigmaNode,
  FigmaColor,
  DesignTokens,
  ColorToken,
  TypographyToken,
  SpacingToken,
  ComponentCandidate,
} from "@/types";

const FIGMA_API_BASE = "https://api.figma.com/v1";

export function parseFigmaUrl(url: string): {
  fileKey: string;
  nodeId?: string;
} | null {
  try {
    const patterns = [
      /figma\.com\/file\/([a-zA-Z0-9]+)/,
      /figma\.com\/design\/([a-zA-Z0-9]+)/,
      /figma\.com\/proto\/([a-zA-Z0-9]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        const nodeIdMatch = url.match(/node-id=([^&]+)/);
        return {
          fileKey: match[1],
          nodeId: nodeIdMatch
            ? decodeURIComponent(nodeIdMatch[1])
            : undefined,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchFigmaFile(
  fileKey: string,
  token: string
): Promise<{ document: FigmaNode; name: string }> {
  const response = await fetch(`${FIGMA_API_BASE}/files/${fileKey}`, {
    headers: {
      "X-Figma-Token": token,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.message || `Figma API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  return { document: data.document, name: data.name };
}

export async function fetchFigmaNode(
  fileKey: string,
  nodeId: string,
  token: string
): Promise<FigmaNode> {
  const response = await fetch(
    `${FIGMA_API_BASE}/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}`,
    {
      headers: {
        "X-Figma-Token": token,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.message || `Figma API error: ${response.status}`
    );
  }

  const data = await response.json();
  const nodes = data.nodes;
  const nodeKey = Object.keys(nodes)[0];
  return nodes[nodeKey].document;
}

function figmaColorToHex(color: FigmaColor): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const a = color.a !== undefined ? color.a : 1;

  if (a < 1) {
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  }

  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function extractColorsFromNode(
  node: FigmaNode,
  colors: Map<string, ColorToken>
): void {
  if (node.fills) {
    for (const fill of node.fills) {
      if (fill.type === "SOLID" && fill.color) {
        const hex = figmaColorToHex(fill.color);
        if (!colors.has(hex)) {
          colors.set(hex, {
            name: `color-${colors.size + 1}`,
            value: hex,
            usage: node.name,
          });
        }
      }
    }
  }

  if (node.children) {
    for (const child of node.children) {
      extractColorsFromNode(child, colors);
    }
  }
}

function extractTypographyFromNode(
  node: FigmaNode,
  typography: Map<string, TypographyToken>
): void {
  if (node.type === "TEXT" && node.style) {
    const style = node.style as Record<string, unknown>;
    const key = `${style.fontFamily}-${style.fontSize}-${style.fontWeight}`;
    if (!typography.has(key)) {
      typography.set(key, {
        name: node.name || `text-${typography.size + 1}`,
        fontFamily: String(style.fontFamily || "sans-serif"),
        fontSize: `${style.fontSize || 16}px`,
        fontWeight: String(style.fontWeight || 400),
        lineHeight: style.lineHeightPx
          ? `${style.lineHeightPx}px`
          : undefined,
        letterSpacing: style.letterSpacing
          ? `${style.letterSpacing}px`
          : undefined,
      });
    }
  }

  if (node.children) {
    for (const child of node.children) {
      extractTypographyFromNode(child, typography);
    }
  }
}

function extractSpacingFromNode(
  node: FigmaNode,
  spacing: Set<number>
): void {
  if (node.absoluteBoundingBox) {
    const { width, height } = node.absoluteBoundingBox;
    if (width > 0 && width <= 200) spacing.add(Math.round(width));
    if (height > 0 && height <= 200) spacing.add(Math.round(height));
  }

  if (node.children) {
    for (const child of node.children) {
      extractSpacingFromNode(child, spacing);
    }
  }
}

function extractComponentsFromNode(
  node: FigmaNode,
  components: ComponentCandidate[]
): void {
  const componentTypes = ["COMPONENT", "INSTANCE", "FRAME", "GROUP"];

  if (componentTypes.includes(node.type) && node.name) {
    components.push({
      id: node.id,
      name: node.name,
      type: node.type,
      bounds: node.absoluteBoundingBox,
      children: node.children?.map((c) => c.id),
      reusable: node.type === "COMPONENT" || node.type === "INSTANCE",
    });
  }

  if (node.children) {
    for (const child of node.children) {
      extractComponentsFromNode(child, components);
    }
  }
}

export function extractDesignTokens(document: FigmaNode): DesignTokens {
  const colorsMap = new Map<string, ColorToken>();
  const typographyMap = new Map<string, TypographyToken>();
  const spacingSet = new Set<number>();

  extractColorsFromNode(document, colorsMap);
  extractTypographyFromNode(document, typographyMap);
  extractSpacingFromNode(document, spacingSet);

  // Create spacing tokens from common values
  const commonSpacings = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64];
  const spacingTokens: SpacingToken[] = commonSpacings
    .filter((v) => spacingSet.has(v))
    .map((v) => ({
      name: `spacing-${v}`,
      value: `${v}px`,
    }));

  return {
    colors: Array.from(colorsMap.values()).slice(0, 20),
    typography: Array.from(typographyMap.values()).slice(0, 15),
    spacing: spacingTokens,
    borderRadius: [],
    shadows: [],
  };
}

export function extractComponentCandidates(
  document: FigmaNode
): ComponentCandidate[] {
  const components: ComponentCandidate[] = [];
  extractComponentsFromNode(document, components);
  return components.slice(0, 50);
}

export async function processFigmaJson(
  json: unknown
): Promise<{
  tokens: DesignTokens;
  components: ComponentCandidate[];
  name: string;
}> {
  const doc = json as { document?: FigmaNode; name?: string } & FigmaNode;
  const document = doc.document || doc;
  const name = doc.name || "Figma Design";

  const tokens = extractDesignTokens(document as FigmaNode);
  const components = extractComponentCandidates(document as FigmaNode);

  return { tokens, components, name };
}
