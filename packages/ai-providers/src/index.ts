export interface LLMProvider {
  name: string;
  generateText(prompt: string): Promise<string>;
}

export interface TTSProvider {
  name: string;
  generateAudio(text: string, voiceId: string, outputPath: string): Promise<void>;
}

export interface ImageProvider {
  name: string;
  generateImage(prompt: string, outputPath: string): Promise<void>;
}

export * from "./mock";
export * from "./openai";
export * from "./gemini";
