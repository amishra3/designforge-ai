import { GeneratedFile, QAReport, QACheck } from "@/types";

function checkAccessibility(files: GeneratedFile[]): QACheck[] {
  const checks: QACheck[] = [];
  const allContent = files.map(f => f.content).join("\n");

  // Check for img without alt
  const imgWithoutAlt = (allContent.match(/<img(?![^>]*alt=)[^>]*>/gi) || []).length;
  checks.push({
    name: "Image alt attributes",
    passed: imgWithoutAlt === 0,
    message: imgWithoutAlt === 0
      ? "All images have alt attributes"
      : `${imgWithoutAlt} image(s) missing alt attribute`,
    severity: "error",
  });

  // Check for aria-label on interactive elements
  const hasAriaLabels = allContent.includes("aria-label") || allContent.includes("aria-labelledby");
  checks.push({
    name: "ARIA labels present",
    passed: hasAriaLabels,
    message: hasAriaLabels
      ? "ARIA labels found in components"
      : "No aria-label attributes found — add them to interactive elements",
    severity: "warning",
  });

  // Check for role attributes
  const hasRoles = allContent.includes('role=');
  checks.push({
    name: "Semantic roles",
    passed: hasRoles,
    message: hasRoles
      ? "Role attributes present"
      : "Consider adding role attributes to custom interactive elements",
    severity: "info",
  });

  // Check for heading hierarchy
  const headings = allContent.match(/<h[1-6]/gi) || [];
  checks.push({
    name: "Heading elements",
    passed: headings.length > 0,
    message: headings.length > 0
      ? `${headings.length} heading(s) found`
      : "No heading elements found — ensure page has proper heading structure",
    severity: "warning",
  });

  // Check for button type
  const buttonsWithoutType = (allContent.match(/<button(?![^>]*type=)[^>]*>/gi) || []).length;
  checks.push({
    name: "Button type attributes",
    passed: buttonsWithoutType === 0,
    message: buttonsWithoutType === 0
      ? "All buttons have type attributes"
      : `${buttonsWithoutType} button(s) missing type attribute`,
    severity: "warning",
  });

  return checks;
}

function checkCodeQuality(files: GeneratedFile[]): QACheck[] {
  const checks: QACheck[] = [];
  const allContent = files.map(f => f.content).join("\n");

  // Check for hardcoded colors
  const hardcodedColors = (allContent.match(/#[0-9a-fA-F]{3,6}(?!\w)/g) || []).length;
  checks.push({
    name: "No hardcoded colors",
    passed: hardcodedColors < 5,
    message: hardcodedColors < 5
      ? "Colors are mostly using variables/tokens"
      : `${hardcodedColors} hardcoded color values found — consider using design tokens`,
    severity: "warning",
  });

  // Check for console.log statements
  const consoleLogs = (allContent.match(/console\.log/g) || []).length;
  checks.push({
    name: "No debug console.log",
    passed: consoleLogs === 0,
    message: consoleLogs === 0
      ? "No console.log statements found"
      : `${consoleLogs} console.log statement(s) found — remove before production`,
    severity: "warning",
  });

  // Check for any type
  const anyTypes = (allContent.match(/:\s*any\b/g) || []).length;
  checks.push({
    name: "TypeScript strict types",
    passed: anyTypes === 0,
    message: anyTypes === 0
      ? "No 'any' types found"
      : `${anyTypes} 'any' type(s) found — use specific types`,
    severity: "warning",
  });

  // Check for TODO comments
  const todos = (allContent.match(/\/\/\s*TODO/gi) || []).length;
  checks.push({
    name: "No TODO comments",
    passed: todos === 0,
    message: todos === 0
      ? "No TODO comments found"
      : `${todos} TODO comment(s) found — complete implementation`,
    severity: "info",
  });

  // Check for dangerouslySetInnerHTML
  const dangerous = (allContent.match(/dangerouslySetInnerHTML/g) || []).length;
  checks.push({
    name: "No unsafe innerHTML",
    passed: dangerous === 0,
    message: dangerous === 0
      ? "No dangerouslySetInnerHTML usage"
      : `${dangerous} dangerouslySetInnerHTML usage(s) found — ensure content is sanitized`,
    severity: "error",
  });

  return checks;
}

function checkResponsiveness(files: GeneratedFile[]): QACheck[] {
  const checks: QACheck[] = [];
  const allContent = files.map(f => f.content).join("\n");

  // Check for responsive classes or media queries
  const hasResponsive =
    allContent.includes("sm:") ||
    allContent.includes("md:") ||
    allContent.includes("lg:") ||
    allContent.includes("@media");
  checks.push({
    name: "Responsive breakpoints",
    passed: hasResponsive,
    message: hasResponsive
      ? "Responsive breakpoints detected"
      : "No responsive breakpoints found — add mobile/tablet styles",
    severity: "warning",
  });

  // Check for fixed pixel widths that might break layout
  const fixedWidths = (allContent.match(/width:\s*\d{4,}px/g) || []).length;
  checks.push({
    name: "No overly wide fixed widths",
    passed: fixedWidths === 0,
    message: fixedWidths === 0
      ? "No problematic fixed widths found"
      : `${fixedWidths} very large fixed width(s) found — use max-width or percentages`,
    severity: "warning",
  });

  // Check for overflow hidden
  const overflowHidden = allContent.includes("overflow-hidden") || allContent.includes("overflow: hidden");
  checks.push({
    name: "Overflow handling",
    passed: overflowHidden,
    message: overflowHidden
      ? "Overflow handling present"
      : "Consider adding overflow handling to prevent layout issues",
    severity: "info",
  });

  return checks;
}

function checkMaintainability(files: GeneratedFile[]): QACheck[] {
  const checks: QACheck[] = [];

  // Check file count is reasonable
  checks.push({
    name: "Component count",
    passed: files.length > 0 && files.length <= 30,
    message: files.length === 0
      ? "No files generated"
      : files.length <= 30
      ? `${files.length} file(s) generated — good componentization`
      : `${files.length} files — consider merging smaller components`,
    severity: "info",
  });

  // Check average file size
  const avgSize = files.length > 0
    ? files.reduce((sum, f) => sum + f.content.length, 0) / files.length
    : 0;
  checks.push({
    name: "File size balance",
    passed: avgSize < 5000,
    message: avgSize < 5000
      ? "Files are a reasonable size"
      : "Some files may be too large — consider splitting into smaller components",
    severity: "info",
  });

  return checks;
}

export function analyzeCode(files: GeneratedFile[]): QAReport {
  if (files.length === 0) {
    return {
      overallScore: 0,
      accessibilityScore: 0,
      codeQualityScore: 0,
      responsiveScore: 0,
      checks: [],
      warnings: ["No files to analyze"],
      passed: false,
    };
  }

  const accessibilityChecks = checkAccessibility(files);
  const codeQualityChecks = checkCodeQuality(files);
  const responsivenessChecks = checkResponsiveness(files);
  const maintainabilityChecks = checkMaintainability(files);

  const allChecks = [
    ...accessibilityChecks,
    ...codeQualityChecks,
    ...responsivenessChecks,
    ...maintainabilityChecks,
  ];

  const scoreChecks = (checks: QACheck[]) => {
    if (checks.length === 0) return 100;
    const errorWeight = 2;
    const warningWeight = 1;
    let totalWeight = 0;
    let passedWeight = 0;
    for (const check of checks) {
      const weight = check.severity === "error" ? errorWeight : warningWeight;
      totalWeight += weight;
      if (check.passed) passedWeight += weight;
    }
    return Math.round((passedWeight / totalWeight) * 100);
  };

  const accessibilityScore = scoreChecks(accessibilityChecks);
  const codeQualityScore = scoreChecks(codeQualityChecks);
  const responsiveScore = scoreChecks(responsivenessChecks);
  const overallScore = Math.round(
    (accessibilityScore * 0.35 + codeQualityScore * 0.4 + responsiveScore * 0.25)
  );

  const warnings = allChecks
    .filter(c => !c.passed && c.severity === "warning")
    .map(c => c.message);

  return {
    overallScore,
    accessibilityScore,
    codeQualityScore,
    responsiveScore,
    checks: allChecks,
    warnings,
    passed: overallScore >= 70,
  };
}
