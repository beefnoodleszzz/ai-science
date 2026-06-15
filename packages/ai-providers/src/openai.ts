import { LLMProvider, TTSProvider } from "./index";
import { executeProvider } from "./execute-provider";
import * as fs from "fs/promises";

export class OpenAILLMProvider implements LLMProvider {
  name = "openai-llm";
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor(apiKey: string, model = "gpt-4o-mini", baseUrl = "https://api.openai.com/v1") {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl;
  }

  async generateText(prompt: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OpenAI API Key is not configured.");
    }

    return executeProvider(
      "openai-llm-text",
      { prompt, model: this.model, baseUrl: this.baseUrl },
      async (signal) => {
        const res = await fetch(`${this.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              { role: "system", content: "You are a helpful AI assistant." },
              { role: "user", content: prompt },
            ],
            temperature: 0.7,
          }),
          signal,
        });

        if (!res.ok) {
          const err = await res.text();
          throw new Error(`OpenAI API failed: ${res.statusText}. Details: ${err}`);
        }

        const data = await res.json() as any;
        return data.choices?.[0]?.message?.content || "";
      }
    );
  }
}

export class OpenAITTSProvider implements TTSProvider {
  name = "openai-tts";
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl = "https://api.openai.com/v1") {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async generateAudio(text: string, voiceId: string, outputPath: string): Promise<void> {
    if (!this.apiKey) {
      throw new Error("OpenAI API Key is not configured.");
    }

    return executeProvider(
      "openai-tts-audio",
      { text, voiceId, outputPath },
      async (signal) => {
        const res = await fetch(`${this.baseUrl}/audio/speech`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: "tts-1",
            input: text,
            voice: voiceId || "alloy",
          }),
          signal,
        });

        if (!res.ok) {
          const err = await res.text();
          throw new Error(`OpenAI TTS API failed: ${res.statusText}. Details: ${err}`);
        }

        const buffer = Buffer.from(await res.arrayBuffer());
        await fs.writeFile(outputPath, buffer);
      }
    );
  }
}

