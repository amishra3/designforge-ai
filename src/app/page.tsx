export const dynamic = "force-dynamic";
import Link from "next/link";
import { Plus, Layers, Zap, Shield, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Sidebar } from "@/components/layout/Sidebar";
import { prisma } from "@/lib/prisma";

async function getProjects() {
  try { return await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { generationRuns: true, designInputs: true } } },
  }); } catch { return []; }
}

export default async function HomePage() {
  const projects = await getProjects();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar projects={projects as Parameters<typeof Sidebar>[0]["projects"]} />
      <main className="ml-64 flex-1 min-h-screen">
        {/* Hero header */}
        <div className="bg-white border-b border-slate-200 px-8 py-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">DesignForge AI</h1>
            </div>
            <p className="text-slate-500 text-sm mb-6">
              Convert Figma designs into production-ready front-end code with multi-agent AI.
            </p>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-indigo-500" /> AI-powered generation</span>
              <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-500" /> QA validation</span>
              <span className="flex items-center gap-1.5"><GitBranch className="w-4 h-4 text-blue-500" /> Multi-framework</span>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-8 py-8">
          {/* Projects header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Projects</h2>
              <p className="text-slate-500 text-sm">{projects.length} project{projects.length !== 1 ? "s" : ""}</p>
            </div>
            <Link href="/projects/new">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
            </Link>
          </div>

          {/* Projects grid */}
          {projects.length === 0 ? (
            <div className="text-center py-20 rounded-2xl border-2 border-dashed border-slate-200">
              <Layers className="w-12 h-12 mx-auto text-slate-200 mb-4" />
              <h3 className="text-slate-700 font-semibold mb-2">No projects yet</h3>
              <p className="text-slate-400 text-sm mb-6">Create your first project to start converting Figma designs to code.</p>
              <Link href="/projects/new">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Project
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project as Parameters<typeof ProjectCard>[0]["project"]} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
