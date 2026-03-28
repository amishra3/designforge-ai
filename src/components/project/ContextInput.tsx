"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContextFile } from "@/types";
import { toast } from "sonner";

interface ContextInputProps {
  projectId: string;
  initialFiles?: ContextFile[];
}

const FILE_ICONS: Record<string, string> = {
  typescript: "📘",
  javascript: "📙",
  css: "🎨",
  scss: "🎨",
  html: "🌐",
  json: "📋",
  markdown: "📝",
  text: "📄",
};

export function ContextInput({ projectId, initialFiles = [] }: ContextInputProps) {
  const [files, setFiles] = useState<ContextFile[]>(initialFiles);
  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(false);

  const uploadFile = async (filename: string, content: string, fileType: string) => {
    const res = await fetch(`/api/projects/${projectId}/context`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename, content, fileType }),
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setLoading(true);
    try {
      for (const file of acceptedFiles) {
        const content = await file.text();
        const ext = file.name.split(".").pop()?.toLowerCase() || "text";
        const fileTypeMap: Record<string, string> = {
          ts: "typescript", tsx: "typescript", js: "javascript",
          jsx: "javascript", css: "css", scss: "scss", html: "html",
          json: "json", md: "markdown",
        };
        const fileType = fileTypeMap[ext] || "text";
        const saved = await uploadFile(file.name, content, fileType);
        setFiles(prev => [saved, ...prev]);
      }
      toast.success(`${acceptedFiles.length} file(s) uploaded`);
    } catch {
      toast.error("Failed to upload files");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/typescript": [".ts", ".tsx"],
      "text/javascript": [".js", ".jsx"],
      "text/css": [".css", ".scss"],
      "text/html": [".html"],
      "application/json": [".json"],
      "text/markdown": [".md"],
    },
  });

  const removeFile = async (fileId: string) => {
    await fetch(`/api/projects/${projectId}/context?fileId=${fileId}`, { method: "DELETE" });
    setFiles(prev => prev.filter(f => f.id !== fileId));
    toast.success("File removed");
  };

  const saveInstructions = async () => {
    if (!instructions.trim()) return;
    setLoading(true);
    try {
      const saved = await uploadFile("_instructions.md", instructions.trim(), "markdown");
      setFiles(prev => [saved, ...prev]);
      setInstructions("");
      toast.success("Instructions saved");
    } catch {
      toast.error("Failed to save instructions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* File upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reference Code Files</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <input {...getInputProps()} />
            {loading ? (
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-600 font-medium mb-1">Drop code files here</p>
                <p className="text-slate-400 text-sm">.ts, .tsx, .js, .css, .scss, .html, .json</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-500" />
            Natural Language Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            placeholder="Describe your coding standards, naming conventions, patterns to follow or avoid, accessibility requirements, or any other context..."
            rows={5}
          />
          <Button
            onClick={saveInstructions}
            disabled={!instructions.trim() || loading}
            variant="outline"
            size="sm"
          >
            Save Instructions
          </Button>
        </CardContent>
      </Card>

      {/* Uploaded files list */}
      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Uploaded Context ({files.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {files.map(file => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg group">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg">{FILE_ICONS[file.fileType] || "📄"}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-700 truncate">{file.filename}</div>
                      <div className="text-xs text-slate-400">{file.content.length.toLocaleString()} chars</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="text-xs">{file.fileType}</Badge>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 rounded hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      aria-label={`Remove ${file.filename}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
