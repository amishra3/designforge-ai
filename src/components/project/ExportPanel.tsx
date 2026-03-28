"use client";

import { useState } from "react";
import {
  Download,
  Copy,
  Check,
  FileCode,
  Package,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { GeneratedFile, Project } from "@/types";
import { toast } from "sonner";

interface ExportPanelProps {
  project: Project;
  runId?: string;
  generatedFiles?: GeneratedFile[];
}

function FileRow({ file }: { file: GeneratedFile }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(file.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = file.content.split("\n").length;

  return (
    <Card className="border-slate-200">
      <CardContent className="py-0 px-0">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left"
          aria-expanded={expanded}
          aria-label={`Toggle file ${file.path}`}
        >
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          )}
          <FileCode className="w-4 h-4 text-indigo-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{file.path}</p>
            <p className="text-xs text-slate-400">{lines} lines · {file.language}</p>
          </div>
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Badge variant="outline" className="text-xs">
              {file.language}
            </Badge>
            <button
              onClick={handleCopy}
              aria-label={`Copy ${file.path}`}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </button>
        {expanded && (
          <div className="border-t border-slate-100">
            <ScrollArea className="h-48">
              <pre className="p-4 text-xs text-slate-700 font-mono whitespace-pre-wrap overflow-x-auto">
                {file.content}
              </pre>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ExportPanel({ project, runId, generatedFiles = [] }: ExportPanelProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const url = runId
        ? `/api/projects/${project.id}/export?runId=${runId}`
        : `/api/projects/${project.id}/export`;

      const res = await fetch(url);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Download failed");
      }

      const blob = await res.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${project.name.replace(/\s+/g, "-").toLowerCase()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      toast.success("Downloaded ZIP successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyAll = async () => {
    const allCode = generatedFiles
      .map((f) => `// ===== ${f.path} =====\n${f.content}`)
      .join("\n\n");
    await navigator.clipboard.writeText(allCode);
    toast.success("All files copied to clipboard");
  };

  if (generatedFiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
        <Package className="w-12 h-12 opacity-40" />
        <p className="font-medium">No files to export</p>
        <p className="text-sm">Generate code first to enable export.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Export</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            {generatedFiles.length} file{generatedFiles.length !== 1 ? "s" : ""} ready to download
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopyAll}>
            <Copy className="w-4 h-4 mr-2" />
            Copy All
          </Button>
          <Button
            onClick={handleDownloadZip}
            disabled={downloading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            {downloading ? "Preparing ZIP..." : "Download ZIP"}
          </Button>
        </div>
      </div>

      {/* File summary */}
      <Card className="bg-slate-50 border-slate-200">
        <CardContent className="py-4 px-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-slate-900">{generatedFiles.length}</div>
              <div className="text-xs text-slate-500">Files</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {(
                  generatedFiles.reduce((sum, f) => sum + f.content.length, 0) / 1024
                ).toFixed(0)}
                <span className="text-sm font-normal ml-0.5">KB</span>
              </div>
              <div className="text-xs text-slate-500">Total Size</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {generatedFiles.reduce((sum, f) => sum + f.content.split("\n").length, 0)}
              </div>
              <div className="text-xs text-slate-500">Lines of Code</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* File List */}
      <div>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Generated Files</h4>
        <div className="space-y-2">
          {generatedFiles.map((file) => (
            <FileRow key={file.path} file={file} />
          ))}
        </div>
      </div>
    </div>
  );
}
