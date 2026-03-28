"use client";

import Link from "next/link";
import { ChevronRight, Settings } from "lucide-react";

interface HeaderProps {
  projectName?: string;
  projectId?: string;
  currentTab?: string;
}

export function Header({ projectName, projectId, currentTab }: HeaderProps) {
  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center px-6 gap-3">
      <Link href="/" className="text-slate-500 hover:text-slate-800 text-sm transition-colors">
        Projects
      </Link>
      {projectName && (
        <>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <Link
            href={projectId ? `/projects/${projectId}` : "#"}
            className="text-slate-700 font-medium text-sm hover:text-slate-900 transition-colors"
          >
            {projectName}
          </Link>
        </>
      )}
      {currentTab && (
        <>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <span className="text-slate-500 text-sm">{currentTab}</span>
        </>
      )}
      <div className="ml-auto flex items-center gap-2">
        {projectId && (
          <Link href={`/projects/${projectId}`}>
            <button className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors" aria-label="Project settings">
              <Settings className="w-4 h-4" />
            </button>
          </Link>
        )}
      </div>
    </header>
  );
}
