"use client";

import { useState } from "react";
import { CheckCircle, Loader2, AlertTriangle, FileText, Component, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ImplementationPlan as IPlan, Project } from "@/types";
import { toast } from "sonner";

interface ImplementationPlanProps {
  project: Project;
  runId?: string;
  onPlanGenerated?: (plan: IPlan, runId: string) => void;
  onApproved?: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ImplementationPlan({ project, runId, onPlanGenerated, onApproved }: ImplementationPlanProps) {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<IPlan | null>(null);
  const [approved, setApproved] = useState(false);

  const generatePlan = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");
      setPlan(data.plan);
      onPlanGenerated?.(data.plan, data.runId);
      if (data.warning) toast.warning(data.warning);
      else toast.success("Implementation plan generated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = () => {
    setApproved(true);
    onApproved?.();
    toast.success("Plan approved — ready to generate code");
  };

  return (
    <div className="space-y-6">
      {!plan && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto text-slate-200 mb-4" />
              <h3 className="font-semibold text-slate-800 mb-2">Generate Implementation Plan</h3>
              <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">
                AI will analyze your design inputs and context to produce a component breakdown,
                file structure, and architecture plan before generating any code.
              </p>
              <Button
                onClick={generatePlan}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyzing design...</>
                ) : (
                  <><FileText className="w-4 h-4 mr-2" />Generate Plan</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {plan && (
        <>
          {/* Components table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Component className="w-4 h-4 text-indigo-500" />
                Component Breakdown ({plan.components.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="text-left px-4 py-3 font-medium text-slate-600">Component</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-600">Type</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-600">Confidence</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-600">File</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.components.map((c, i) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-medium text-slate-800">{c.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs capitalize">{c.type}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`text-xs ${c.isReuse ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                            {c.isReuse ? "♻ Reuse" : "✨ New"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Progress value={c.confidence} className="w-16 h-1.5" />
                            <span className="text-xs text-slate-500">{c.confidence}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{c.filepath}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Design tokens */}
          {plan.designTokens.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Design Tokens to Extract</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {plan.designTokens.map((token, i) => (
                    <Badge key={i} variant="secondary">{token}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ambiguities */}
          {plan.ambiguities.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-yellow-700">
                  <AlertTriangle className="w-4 h-4" />
                  Flagged Ambiguities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {plan.ambiguities.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-yellow-700">
                      <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      {a}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            {!approved ? (
              <>
                <Button onClick={handleApprove} className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve Plan & Proceed
                </Button>
                <Button onClick={generatePlan} variant="outline" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Regenerate Plan
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-emerald-600 font-medium">
                <CheckCircle className="w-5 h-5" />
                Plan approved — proceed to Generate tab
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
