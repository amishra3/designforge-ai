"use client";

import { useState, useRef } from "react";
import { Play, FileCode, Copy, Check, ChevronRight, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { GeneratedFile, ImplementationPlan, Project } from "@/types";
import { toast } from "sonner";
import SyntaxHighlighter from "react-syntax-highlighter";
import { atomOneDark } from "react-syntax-highlighter/dist/esm/styles/hljs";

interface CodeGeneratorProps {
  project: Project;
  runId?: string;
  plan?: ImplementationPlan;
  onGenerated?: (files: GeneratedFile[]) => void;
}

export function CodeGenerator({ project, runId, plan, onGenerated }: CodeGeneratorProps) {
  const [generating, setGenerating] = useState(false);
  const [streamOutput, setStreamOutput] = useState("");
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = async () => {
    if (!runId && !plan) {
      toast.error("Generate a plan first before generating code");
      return;
    }

    setGenerating(true);
    setStreamOutput("");
    setGeneratedFiles([]);
    setSelectedFile(null);
    setError(null);
    setProgress(10);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(`/api/projects/${project.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        setProgress(30);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          setStreamOutput(fullText);
          setProgress((p) => Math.min(p + 2, 90));
        }
      }

      // Re-fetch project to get parsed generated files
      const projectRes = await fetch(`/api/projects/${project.id}`);
      if (projectRes.ok) {
        const projectData = await projectRes.json();
        const latestRun = projectData.generationRuns?.[0];
        if (latestRun?.generatedFiles) {
          const files: GeneratedFile[] = latestRun.generatedFiles;
          setGeneratedFiles(files);
          if (files.length > 0) setSelectedFile(files[0]);
          onGenerated?.(files);
          toast.success(`Generated ${files.length} file${files.length !== 1 ? "s" : ""}`);
        }
      }

      setProgress(100);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      const msg = err instanceof Error ? err.message : "Generation failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!selectedFile) return;
    await navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAll = async () => {
    if (generatedFiles.length === 0) return;
    const allCode = generatedFiles
      .map((f) => `// ===== ${f.path} =====\n${f.content}`)
      .join("\n\n");
    await navigator.clipboard.writeText(allCode);
    toast.success("All files copied to clipboard");
  };

  const getLanguage = (file: GeneratedFile) => {
    const map: Record<string, string> = {
      typescript: "typescript",
      javascript: "javascript",
      css: "css",
      html: "html",
      json: "json",
      markdown: "markdown",
    };
    return map[file.language] || "typescript";
  };

  if (!plan && !runId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
        <FileCode className="w-12 h-12 opacity-40" />
        <p className="font-medium">No plan yet</p>
        <p className="text-sm">Generate an implementation plan first, then approve it to proceed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Code Generation</h3>
          {plan && (
            <p className="text-sm text-slate-500 mt-0.5">
              {plan.components.length} component{plan.components.length !== 1 ? "s" : ""} ·{" "}
              {plan.estimatedFiles} estimated files
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {generatedFiles.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleCopyAll}>
              <Copy className="w-4 h-4 mr-2" />
              Copy All
            </Button>
          )}
          <Button
            onClick={handleGenerate}
            disabled={generating}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                {generatedFiles.length > 0 ? "Regenerate" : "Generate Code"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress */}
      {generating && (
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-slate-500 text-center">AI is generating your code...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-3 px-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* File tree + code viewer */}
      {generatedFiles.length > 0 && (
        <div className="grid grid-cols-[240px_1fr] gap-4 h-[600px]">
          {/* File Tree */}
          <Card className="border-slate-200 overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-100">
              <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Generated Files ({generatedFiles.length})
              </CardTitle>
            </CardHeader>
            <ScrollArea className="h-[calc(100%-48px)]">
              <div className="p-2">
                {generatedFiles.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-colors ${
                      selectedFile?.path === file.path
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                    aria-label={`View file: ${file.path}`}
                    data-selected={selectedFile?.path === file.path}
                  >
                    <FileCode className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{file.path.split("/").pop()}</span>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Code Viewer */}
          <Card className="border-slate-200 overflow-hidden">
            {selectedFile ? (
              <>
                <CardHeader className="py-3 px-4 border-b border-slate-100 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span className="text-xs text-slate-600 font-medium">{selectedFile.path}</span>
                    <Badge variant="outline" className="text-xs">
                      {selectedFile.language}
                    </Badge>
                  </div>
                  <button
                    onClick={handleCopy}
                    aria-label="Copy file content"
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </CardHeader>
                <ScrollArea className="h-[calc(100%-48px)]">
                  <SyntaxHighlighter
                    language={getLanguage(selectedFile)}
                    style={atomOneDark}
                    customStyle={{
                      margin: 0,
                      borderRadius: 0,
                      fontSize: "12px",
                      minHeight: "100%",
                    }}
                    showLineNumbers
                  >
                    {selectedFile.content}
                  </SyntaxHighlighter>
                </ScrollArea>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                Select a file to view its content
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Live stream output while generating */}
      {generating && streamOutput && generatedFiles.length === 0 && (
        <Card className="border-slate-200">
          <CardHeader className="py-2 px-4 border-b border-slate-100">
            <CardTitle className="text-xs text-slate-500">Live Output</CardTitle>
          </CardHeader>
          <ScrollArea className="h-64">
            <pre className="p-4 text-xs text-slate-700 font-mono whitespace-pre-wrap">
              {streamOutput}
            </pre>
          </ScrollArea>
        </Card>
      )}
    </div>
  );
}
