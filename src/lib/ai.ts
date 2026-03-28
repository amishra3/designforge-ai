import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { LanguageModel } from "ai";

export type AiProvider = "openai" | "anthropic";

export function createAIProvider(
  provider: string,
  apiKey?: string | null
): LanguageModel {
  switch (provider) {
    case "openai": {
      if (!apiKey) throw new Error("OpenAI API key is required");
      const openai = createOpenAI({ apiKey });
      return openai("gpt-4o");
    }

    case "anthropic": {
      if (!apiKey) throw new Error("Anthropic API key is required");
      const anthropic = createAnthropic({ apiKey });
      return anthropic("claude-3-5-sonnet-20241022");
    }

    default: {
      // Fallback to OpenAI with provided key or env key
      const key = apiKey || process.env.OPENAI_API_KEY;
      if (!key) throw new Error("API key is required");
      const openai = createOpenAI({ apiKey: key });
      return openai("gpt-4o");
    }
  }
}

export function getProviderDisplayName(provider: string): string {
  const names: Record<string, string> = {
    openai: "OpenAI GPT-4o",
    anthropic: "Anthropic Claude 3.5 Sonnet",
  };
  return names[provider] || provider;
}

export const getAIModel = createAIProvider;
