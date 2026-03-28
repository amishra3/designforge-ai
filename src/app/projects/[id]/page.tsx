"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ProjectSetup } from "@/components/project/ProjectSetup";
import { FigmaInput } from "@/components/project/FigmaInput";
import { ContextInput } from "@/components/project/ContextInput";
import { ImplementationPlan } from "@/components/project/ImplementationPlan";
import { CodeGenerator } from "@/components/project/CodeGenerator";
import { QAReport } from "@/components/project/QAReport";
import { ExportPanel } from "@/components/project/ExportPanel";
import { Project, GeneratedFile, QAReport as QAReportType } from "@/types";
import { Loader2 } from "lucide-react";

const TABS = [
  { value: "setup", label: "⚙️ Setup" },
  { value: "design", label: "🎨 Design Input" },
  { value: "context", label: "📁 Context" },
  { value: "plan", label: "📋 Plan" },
  { value: "generate", label: "⚡ Generate" },
  { value: "qa", label: "🛡️ QA" },
  { value: "export", label: "📦 Export" },
];

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("setup");
  const [runId, setRunId] = useState<string | undefined>();
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [qaReport, setQaReport] = useState<QAReportType | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchProject(); }, [projectId]);

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setProject(data);

      // Restore latest run state
      const latestRun = data.generationRuns?.[0];
      if (latestRun) {
        setRunId(latestRun.id);
        if (latestRun.generatedFiles) setGeneratedFiles(latestRun.generatedFiles);
        if (latestRun.qaReport) setQaReport(latestRun.qaReport);
      }
    } catch {
      // project not found
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <main className="ml-64 flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <main className="ml-64 flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-500">Project not found.</p>
          </div>
        </main>
      </div>
    );
  }

  const currentTabLabel = TABS.find(t => t.value === activeTab)?.label || "";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 flex-1 flex flex-col min-h-screen">
        <Header
          projectName={project.name}
          projectId={project.id}
          currentTab={currentTabLabel}
        />

        <div className="flex-1 p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 bg-white border border-slate-200 p-1 rounded-xl h-auto flex-wrap gap-1">
              {TABS.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-sm"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="setup">
              <ProjectSetup
                project={project}
                onSave={(updated) => setProject(p => p ? { ...p, ...updated } : p)}
              />
            </TabsContent>

            <TabsContent value="design">
              <FigmaInput
                projectId={project.id}
                onSuccess={() => {}}
              />
            </TabsContent>

            <TabsContent value="context">
              <ContextInput
                projectId={project.id}
                initialFiles={project.contextFiles || []}
              />
            </TabsContent>

            <TabsContent value="plan">
              <ImplementationPlan
                project={project}
                runId={runId}
                onPlanGenerated={(_newPlan, newRunId) => {
                  setRunId(newRunId);
                }}
                onApproved={() => setActiveTab("generate")}
              />
            </TabsContent>

            <TabsContent value="generate">
              <CodeGenerator
                project={project}
                runId={runId}
              />
            </TabsContent>

            <TabsContent value="qa">
              <QAReport
                project={project}
                runId={runId}
                initialReport={qaReport || undefined}
              />
            </TabsContent>

            <TabsContent value="export">
              <ExportPanel
                project={project}
                runId={runId}
                generatedFiles={generatedFiles}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
