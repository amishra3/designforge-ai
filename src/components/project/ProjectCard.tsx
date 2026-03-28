"use client";

import Link from "next/link";
import { Calendar, Code2, ArrowRight, Layers } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Project } from "@/types";

const FRAMEWORK_LABELS: Record<string, string> = {
  react: "React",
  nextjs: "Next.js",
  vue: "Vue",
  angular: "Angular",
  html: "HTML/CSS/JS",
  webcomponents: "Web Components",
  "html-email": "HTML Email",
  mjml: "MJML",
};

const FRAMEWORK_COLORS: Record<string, string> = {
  react: "bg-cyan-100 text-cyan-700",
  nextjs: "bg-slate-100 text-slate-700",
  vue: "bg-green-100 text-green-700",
  angular: "bg-red-100 text-red-700",
  html: "bg-orange-100 text-orange-700",
  webcomponents: "bg-purple-100 text-purple-700",
  "html-email": "bg-yellow-100 text-yellow-700",
  mjml: "bg-pink-100 text-pink-700",
};

interface ProjectCardProps {
  project: Project & { _count?: { generationRuns: number; designInputs: number } };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const frameworkLabel = FRAMEWORK_LABELS[project.targetFramework] || project.targetFramework;
  const frameworkColor = FRAMEWORK_COLORS[project.targetFramework] || "bg-slate-100 text-slate-700";
  const date = new Date(project.updatedAt).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <Card className="group hover:shadow-md transition-all duration-200 border-slate-200 hover:border-indigo-200">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Layers className="w-5 h-5 text-indigo-600" />
          </div>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${frameworkColor}`}>
            {frameworkLabel}
          </span>
        </div>
        <h3 className="font-semibold text-slate-900 text-base mb-1 group-hover:text-indigo-600 transition-colors">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-slate-500 text-sm line-clamp-2 mb-3">{project.description}</p>
        )}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Code2 className="w-3 h-3" />
            {project._count?.generationRuns || 0} run{project._count?.generationRuns !== 1 ? "s" : ""}
          </span>
          <span className={`px-2 py-0.5 rounded text-xs ${project.outputType === "email" ? "bg-yellow-50 text-yellow-600" : "bg-blue-50 text-blue-600"}`}>
            {project.outputType === "email" ? "Email" : "Web"}
          </span>
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar className="w-3 h-3" />
          {date}
        </span>
        <Link href={`/projects/${project.id}`}>
          <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 -mr-2">
            Open
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
