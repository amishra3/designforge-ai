"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, ArrowRight, ArrowLeft, Check, Loader2, Key, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const STEPS = ["Project Details", "Framework & Style", "AI Provider"];

const WEB_FRAMEWORKS = [
  { value: "react", label: "React 18", desc: "Component-based UI library" },
  { value: "nextjs", label: "Next.js 14", desc: "Full-stack React framework" },
  { value: "vue", label: "Vue 3", desc: "Progressive JS framework" },
  { value: "angular", label: "Angular 17", desc: "TypeScript-first framework" },
  { value: "html", label: "Plain HTML/CSS/JS", desc: "No framework dependencies" },
  { value: "webcomponents", label: "Web Components", desc: "Native browser components" },
];

const EMAIL_FRAMEWORKS = [
  { value: "html-email", label: "HTML Email", desc: "Responsive table-based email" },
  { value: "mjml", label: "MJML", desc: "Email markup language" },
];

const CSS_STRATEGIES = [
  { value: "tailwind", label: "Tailwind CSS" },
  { value: "cssmodules", label: "CSS Modules" },
  { value: "scss", label: "SCSS / Sass" },
  { value: "styled-components", label: "styled-components" },
  { value: "vanilla", label: "Vanilla CSS" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [creating, setCreating] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    outputType: "web" as "web" | "email",
    targetFramework: "react",
    cssStrategy: "tailwind",
    aiProvider: "openai" as "openai" | "anthropic" | "genspark",
    aiApiKey: "",
  });

  const frameworks = form.outputType === "email" ? EMAIL_FRAMEWORKS : WEB_FRAMEWORKS;

  const canNext = () => {
    if (step === 0) return form.name.trim().length > 0;
    if (step === 1) return !!form.targetFramework;
    return true;
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create project");
      const project = await res.json();
      toast.success("Project created!");
      router.push(`/projects/${project.id}`);
    } catch {
      toast.error("Failed to create project");
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-slate-900">New Project</div>
            <div className="text-slate-500 text-sm">DesignForge AI</div>
          </div>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 transition-colors ${
                i < step ? "bg-emerald-500 text-white" :
                i === step ? "bg-indigo-600 text-white" :
                "bg-slate-200 text-slate-500"
              }`}>
                {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span className={`text-xs ${i === step ? "text-slate-700 font-medium" : "text-slate-400"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className="h-px flex-1 bg-slate-200 ml-1" />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-slate-900 mb-4">Project Details</h2>
              <div>
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="My Design System"
                  className="mt-1.5"
                  autoFocus
                />
              </div>
              <div>
                <Label htmlFor="desc">Description</Label>
                <Textarea
                  id="desc"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What are you converting?"
                  rows={3}
                  className="mt-1.5"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-slate-900 mb-4">Framework & Styling</h2>

              {/* Output type */}
              <div>
                <Label>Output Type</Label>
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  {(["web", "email"] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => {
                        const fw = type === "email" ? "html-email" : "react";
                        setForm(f => ({ ...f, outputType: type, targetFramework: fw }));
                      }}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        form.outputType === type ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="font-medium text-sm">{type === "web" ? "🌐 Web App" : "📧 Email"}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Framework */}
              <div>
                <Label>Framework</Label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {frameworks.map(fw => (
                    <button
                      key={fw.value}
                      onClick={() => setForm(f => ({ ...f, targetFramework: fw.value }))}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        form.targetFramework === fw.value ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="font-medium text-xs text-slate-900">{fw.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{fw.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* CSS */}
              {form.outputType === "web" && (
                <div>
                  <Label>CSS Strategy</Label>
                  <Select value={form.cssStrategy} onValueChange={(v) => setForm(f => ({ ...f, cssStrategy: v ?? f.cssStrategy }))}>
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
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-slate-900 mb-4">AI Provider</h2>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: "openai", label: "OpenAI", sub: "GPT-4o", emoji: "🟢" },
                  { value: "anthropic", label: "Anthropic", sub: "Claude 3.5 Sonnet", emoji: "🟤" },
                ] as const).map(p => (
                  <button
                    key={p.value}
                    onClick={() => setForm(f => ({ ...f, aiProvider: p.value, aiApiKey: "" }))}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      form.aiProvider === p.value ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xl mb-1">{p.emoji}</div>
                    <div className="font-medium text-xs text-slate-900">{p.label}</div>
                    <div className="text-xs text-slate-400">{p.sub}</div>
                  </button>
                ))}
              </div>

              {(form.aiProvider === "openai" || form.aiProvider === "anthropic") && (
                <div>
                  <Label htmlFor="apiKey">
                    <Key className="w-3 h-3 inline mr-1" />
                    API Key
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
                      aria-label={showKey ? "Hide key" : "Show key"}
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Stored locally, never shared.</p>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-5">
          <Button
            variant="outline"
            onClick={() => step > 0 ? setStep(s => s - 1) : router.push("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep(s => s + 1)}
              disabled={!canNext()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleCreate}
              disabled={creating || !form.name.trim()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
              {creating ? "Creating..." : "Create Project"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
