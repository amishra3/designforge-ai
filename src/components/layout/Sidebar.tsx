"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Layers, Plus, Moon, Sun, FolderOpen, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Project } from "@/types";

interface SidebarProps {
  projects?: Project[];
}

export function Sidebar({ projects = [] }: SidebarProps) {
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);

  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-tight">DesignForge</div>
            <div className="text-slate-400 text-xs">AI Code Generator</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 py-4 flex-1 overflow-y-auto">
        <Link href="/">
          <div className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${pathname === "/" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}>
            <Home className="w-4 h-4" />
            Dashboard
          </div>
        </Link>

        {/* Projects */}
        <div className="mt-4 mb-2">
          <div className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Projects
          </div>
          {projects.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500 italic">No projects yet</div>
          ) : (
            projects.slice(0, 10).map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors truncate ${
                    pathname === `/projects/${project.id}`
                      ? "bg-slate-700 text-white"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <FolderOpen className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{project.name}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-4 border-t border-slate-700 space-y-2">
        <Link href="/projects/new">
          <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
        <button
          onClick={toggleDark}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {darkMode ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </aside>
  );
}
