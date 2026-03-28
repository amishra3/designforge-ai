"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Link, FileJson, ImageIcon, Loader2, CheckCircle, Palette, Type, Space } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DesignTokens, ComponentCandidate } from "@/types";
import { toast } from "sonner";

interface FigmaInputProps {
  projectId: string;
  onSuccess?: (tokens: DesignTokens, components: ComponentCandidate[]) => void;
}

interface FetchResult {
  tokens: DesignTokens;
  components: ComponentCandidate[];
  designName: string;
  componentCount: number;
}

export function FigmaInput({ projectId, onSuccess }: FigmaInputProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [figmaUrl, setFigmaUrl] = useState("");
  const [figmaToken, setFigmaToken] = useState("");

  const handleSubmit = async (method: string, extra: Record<string, unknown> = {}) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/figma`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method, figmaUrl, figmaToken, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process design");
      setResult(data);
      onSuccess?.(data.tokens, data.components);
      toast.success(`Design processed: ${data.componentCount} components found`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to process design");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onJsonDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const text = await file.text();
    handleSubmit("json", { rawJson: text });
  }, [projectId]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onScreenshotDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    handleSubmit("screenshot", { screenshotPath: file.name });
  }, [projectId]);

  const JsonDropzone = useDropzone({ onDrop: onJsonDrop, accept: { "application/json": [".json"] }, maxFiles: 1 });
  const ScreenshotDropzone = useDropzone({ onDrop: onScreenshotDrop, accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] }, maxFiles: 1 });

  return (
    <div className="space-y-6">
      <Tabs defaultValue="url">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="url"><Link className="w-3.5 h-3.5 mr-1.5" />Figma URL</TabsTrigger>
          <TabsTrigger value="json"><FileJson className="w-3.5 h-3.5 mr-1.5" />JSON File</TabsTrigger>
          <TabsTrigger value="screenshot"><ImageIcon className="w-3.5 h-3.5 mr-1.5" />Screenshot</TabsTrigger>
        </TabsList>

        {/* URL Tab */}
        <TabsContent value="url">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Figma API Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="figmaUrl">Figma Share URL</Label>
                <Input
                  id="figmaUrl"
                  value={figmaUrl}
                  onChange={e => setFigmaUrl(e.target.value)}
                  placeholder="https://www.figma.com/file/..."
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="figmaToken">Personal Access Token</Label>
                <Input
                  id="figmaToken"
                  type="password"
                  value={figmaToken}
                  onChange={e => setFigmaToken(e.target.value)}
                  placeholder="figd_..."
                  className="mt-1.5"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Get your token from Figma → Account Settings → Personal Access Tokens
                </p>
              </div>
              <Button
                onClick={() => handleSubmit("url")}
                disabled={loading || !figmaUrl || !figmaToken}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link className="w-4 h-4 mr-2" />}
                {loading ? "Fetching..." : "Fetch Design"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* JSON Tab */}
        <TabsContent value="json">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upload Figma JSON Export</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                {...JsonDropzone.getRootProps()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  JsonDropzone.isDragActive ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input {...JsonDropzone.getInputProps()} />
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
                ) : (
                  <>
                    <FileJson className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-600 font-medium mb-1">Drop your Figma JSON file here</p>
                    <p className="text-slate-400 text-sm">or click to browse — accepts .json</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Screenshot Tab */}
        <TabsContent value="screenshot">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upload Design Screenshot</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                {...ScreenshotDropzone.getRootProps()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  ScreenshotDropzone.isDragActive ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input {...ScreenshotDropzone.getInputProps()} />
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
                ) : (
                  <>
                    <Upload className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-600 font-medium mb-1">Drop your design screenshot here</p>
                    <p className="text-slate-400 text-sm">PNG, JPG, WebP accepted</p>
                    <p className="text-xs text-slate-400 mt-2 bg-yellow-50 rounded-lg px-3 py-1.5 inline-block">
                      AI vision will interpret the design — tokens will be approximated
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Result Preview */}
      {result && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">Design processed: <strong>{result.designName}</strong></span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Colors */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Palette className="w-4 h-4 text-indigo-500" />
                  Colors ({result.tokens.colors.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {result.tokens.colors.slice(0, 12).map((color, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <div
                        className="w-5 h-5 rounded-full border border-slate-200"
                        style={{ backgroundColor: color.value }}
                        title={color.value}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Typography */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Type className="w-4 h-4 text-indigo-500" />
                  Typography ({result.tokens.typography.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {result.tokens.typography.slice(0, 4).map((t, i) => (
                    <div key={i} className="text-xs text-slate-600 truncate">
                      {t.name}: {t.fontSize}/{t.fontWeight}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Components */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Space className="w-4 h-4 text-indigo-500" />
                  Components ({result.componentCount})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {result.components.slice(0, 6).map((c, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {c.name}
                    </Badge>
                  ))}
                  {result.components.length > 6 && (
                    <Badge variant="outline" className="text-xs">+{result.components.length - 6} more</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
