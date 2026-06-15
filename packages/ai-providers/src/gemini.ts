import { LLMProvider } from "./index";
import { executeProvider } from "./execute-provider";

export class GeminiLLMProvider implements LLMProvider {
  name = "gemini-llm";
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor(apiKey: string, model = "gemini-1.5-flash", baseUrl = "https://generativelanguage.googleapis.com/v1beta") {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl;
  }

  async generateText(prompt: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Gemini API Key is not configured.");
    }

    return executeProvider(
      "gemini-llm-text",
      { prompt, model: this.model, baseUrl: this.baseUrl },
      async (signal) => {
        const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.7,
            }
          }),
          signal,
        });

        if (!res.ok) {
          const err = await res.text();
          throw new Error(`Gemini API failed: ${res.statusText}. Details: ${err}`);
        }

        const data = await res.json() as any;
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      }
    );
  }
}

