"use client";

import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  ShieldCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { QAReport as QAReportType, Project } from "@/types";
import { toast } from "sonner";

interface QAReportProps {
  project: Project;
  runId?: string;
  initialReport?: QAReportType;
  onReportGenerated?: (report: QAReportType) => void;
}

function ScoreRing({ score, label }: { score: number; label: string }) {
  const color =
    score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : "text-red-500";
  const bgColor =
    score >= 80 ? "bg-green-50" : score >= 60 ? "bg-yellow-50" : "bg-red-50";

  return (
    <div className={`flex flex-col items-center p-4 rounded-xl ${bgColor}`}>
      <div className={`text-3xl font-bold ${color}`}>{score}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </div>
  );
}

function SeverityIcon({ severity }: { severity: "error" | "warning" | "info" }) {
  if (severity === "error")
    return <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />;
  if (severity === "warning")
    return <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0" />;
  return <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />;
}

export function QAReport({
  project,
  runId,
  initialReport,
  onReportGenerated,
}: QAReportProps) {
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<QAReportType | null>(initialReport || null);

  const handleRunQA = async () => {
    setRunning(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "QA analysis failed");
      }

      const data = await res.json();
      setReport(data.qaReport);
      onReportGenerated?.(data.qaReport);
      toast.success("QA analysis complete");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "QA failed");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Run button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Quality Assurance</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Automated checks for accessibility, code quality, and responsiveness
          </p>
        </div>
        <Button
          onClick={handleRunQA}
          disabled={running}
          variant={report ? "outline" : "default"}
          className={!report ? "bg-indigo-600 hover:bg-indigo-700 text-white" : ""}
        >
          {running ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              {report ? (
                <RefreshCw className="w-4 h-4 mr-2" />
              ) : (
                <ShieldCheck className="w-4 h-4 mr-2" />
              )}
              {report ? "Re-run QA" : "Run QA Analysis"}
            </>
          )}
        </Button>
      </div>

      {!report && !running && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
          <ShieldCheck className="w-12 h-12 opacity-40" />
          <p className="font-medium">No QA report yet</p>
          <p className="text-sm">Generate and run QA after code generation to see results.</p>
        </div>
      )}

      {report && (
        <>
          {/* Score overview */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              {report.passed ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
              <span
                className={`font-semibold ${report.passed ? "text-green-700" : "text-red-700"}`}
              >
                {report.passed ? "QA Passed" : "QA Failed"}
              </span>
              <Badge variant={report.passed ? "default" : "destructive"} className="ml-auto">
                Score: {report.overallScore}/100
              </Badge>
            </div>
            <Progress
              value={report.overallScore}
              className="h-3 mb-4"
            />
            <div className="grid grid-cols-3 gap-3">
              <ScoreRing score={report.accessibilityScore} label="Accessibility" />
              <ScoreRing score={report.codeQualityScore} label="Code Quality" />
              <ScoreRing score={report.responsiveScore} label="Responsive" />
            </div>
          </div>

          <Separator />

          {/* Checks */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3">
              Checks ({report.checks.filter((c) => c.passed).length}/{report.checks.length} passed)
            </h4>
            <div className="space-y-2">
              {report.checks.map((check, idx) => (
                <Card
                  key={idx}
                  className={`border ${
                    check.passed
                      ? "border-green-100 bg-green-50/50"
                      : check.severity === "error"
                      ? "border-red-100 bg-red-50/50"
                      : check.severity === "warning"
                      ? "border-yellow-100 bg-yellow-50/50"
                      : "border-blue-100 bg-blue-50/50"
                  }`}
                >
                  <CardContent className="py-3 px-4">
                    <div className="flex items-start gap-3">
                      {check.passed ? (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <SeverityIcon severity={check.severity} />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800">{check.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{check.message}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-xs flex-shrink-0 ${
                          check.passed
                            ? "border-green-200 text-green-700"
                            : check.severity === "error"
                            ? "border-red-200 text-red-700"
                            : check.severity === "warning"
                            ? "border-yellow-200 text-yellow-700"
                            : "border-blue-200 text-blue-700"
                        }`}
                      >
                        {check.passed ? "pass" : check.severity}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Warnings */}
          {report.warnings.length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3">
                  Warnings ({report.warnings.length})
                </h4>
                <ul className="space-y-1.5">
                  {report.warnings.map((warning, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      {warning}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
