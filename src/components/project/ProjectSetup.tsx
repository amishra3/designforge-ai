"use client";

import { useState } from "react";
import { Save, Key, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Project, OutputType, TargetFramework, CssStrategy, AiProvider } from "@/types";
import { toast } from "sonner";

const WEB_FRAMEWORKS: { value: TargetFramework; label: string }[] = [
  { value: "react", label: "React 18" },
  { value: "nextjs", label: "Next.js 14" },
  { value: "vue", label: "Vue 3" },
  { value: "angular", label: "Angular 17" },
  { value: "html", label: "Plain HTML/CSS/JS" },
  { value: "webcomponents", label: "Web Components" },
];

const EMAIL_FRAMEWORKS: { value: TargetFramework; label: string }[] = [
  { value: "html-email", label: "Responsive HTML Email" },
  { value: "mjml", label: "MJML" },
];

const CSS_STRATEGIES: { value: CssStrategy; label: string }[] = [
  { value: "tailwind", label: "Tailwind CSS" },
  { value: "cssmodules", label: "CSS Modules" },
  { value: "scss", label: "SCSS / Sass" },
  { value: "styled-components", label: "styled-components" },
  { value: "vanilla", label: "Vanilla CSS" },
];

interface ProjectSetupProps {
  project: Project;
  onSave?: (updated: Partial<Project>) => void;
}

export function ProjectSetup({ project, onSave }: ProjectSetupProps) {
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [form, setForm] = useState({
    name: project.name,
    description: project.description || "",
    outputType: project.outputType as OutputType,
    targetFramework: project.targetFramework as TargetFramework,
    cssStrategy: project.cssStrategy as CssStrategy,
    aiProvider: project.aiProvider as AiProvider,
    aiApiKey: project.aiApiKey || "",
  });

  const frameworks = form.outputType === "email" ? EMAIL_FRAMEWORKS : WEB_FRAMEWORKS;

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to save");
      onSave?.(form);
      toast.success("Project settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Basic info */}
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>Basic information about this project</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="My Design Project"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What are you building?"
              rows={3}
              className="mt-1.5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Output type */}
      <Card>
        <CardHeader>
          <CardTitle>Output Type</CardTitle>
          <CardDescription>What kind of output should be generated?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {(["web", "email"] as OutputType[]).map(type => (
              <button
                key={type}
                onClick={() => {
                  const newFramework = type === "email" ? "html-email" : "react";
                  setForm(f => ({ ...f, outputType: type, targetFramework: newFramework as TargetFramework }));
                }}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  form.outputType === type
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="font-medium text-sm text-slate-900">
                  {type === "web" ? "🌐 Web App" : "📧 Email Template"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {type === "web" ? "React, Next.js, Vue, Angular..." : "HTML Email, MJML..."}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Framework & CSS */}
      <Card>
        <CardHeader>
          <CardTitle>Framework & Styling</CardTitle>
          <CardDescription>Choose your target framework and CSS approach</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Target Framework</Label>
            <Select value={form.targetFramework} onValueChange={v => setForm(f => ({ ...f, targetFramework: v as TargetFramework }))}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {frameworks.map(fw => (
                  <SelectItem key={fw.value} value={fw.value}>{fw.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {form.outputType === "web" && (
            <div>
              <Label>CSS Strategy</Label>
              <Select value={form.cssStrategy} onValueChange={v => setForm(f => ({ ...f, cssStrategy: v as CssStrategy }))}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CSS_STRATEGIES.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Provider */}
      <Card>
        <CardHeader>
          <CardTitle>AI Provider</CardTitle>
          <CardDescription>Choose which AI model powers code generation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: "openai", label: "OpenAI", sub: "GPT-4o", emoji: "🟢" },
              { value: "anthropic", label: "Anthropic", sub: "Claude 3.5 Sonnet", emoji: "🟤" },
            ] as { value: AiProvider; label: string; sub: string; emoji: string }[]).map(p => (
              <button
                key={p.value}
                onClick={() => setForm(f => ({ ...f, aiProvider: p.value, aiApiKey: "" }))}
                className={`p-3 rounded-xl border-2 text-center transition-all ${
                  form.aiProvider === p.value
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="text-xl mb-1">{p.emoji}</div>
                <div className="font-medium text-sm text-slate-900">{p.label}</div>
                <div className="text-xs text-slate-500">{p.sub}</div>
              </button>
            ))}
          </div>

          {(form.aiProvider === "openai" || form.aiProvider === "anthropic") && (
            <div>
              <Label htmlFor="apiKey">
                <Key className="w-3.5 h-3.5 inline mr-1" />
                {form.aiProvider === "openai" ? "OpenAI" : "Anthropic"} API Key
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="apiKey"
                  type={showKey ? "text" : "password"}
                  value={form.aiApiKey}
                  onChange={e => setForm(f => ({ ...f, aiApiKey: e.target.value }))}
                  placeholder={form.aiProvider === "openai" ? "sk-..." : "sk-ant-..."}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1.5">Your key is stored locally and never shared.</p>
            </div>
          )}

        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700">
        <Save className="w-4 h-4 mr-2" />
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
