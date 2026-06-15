import { LLMProvider, TTSProvider, ImageProvider } from "./index";
import { spawn } from "child_process";

export class MockLLMProvider implements LLMProvider {
  name = "mock-llm";

  async generateText(prompt: string): Promise<string> {
    // Determine the type of request by parsing the prompt
    if (prompt.includes("选题") || prompt.includes("脚本")) {
      if (prompt.includes("分镜") || prompt.includes("storyboard")) {
        // Return mock storyboard JSON
        return JSON.stringify({
          scenes: [
            {
              id: "scene_1",
              segmentId: "seg_1",
              order: 1,
              visualType: "hook_card",
              templateId: "hook_big_text_v1",
              layoutConfig: { title: "AI科普开发" },
              motionConfig: { transition: "fade" },
            },
            {
              id: "scene_2",
              segmentId: "seg_2",
              order: 2,
              visualType: "screen_record",
              templateId: "screen_record_full_v1",
              layoutConfig: { zoom: 1 },
              motionConfig: { transition: "slide" },
            },
            {
              id: "scene_3",
              segmentId: "seg_3",
              order: 3,
              visualType: "ending_card",
              templateId: "conclusion_one_sentence_v1",
              layoutConfig: { cta: "点击关注" },
              motionConfig: {},
            },
          ],
        }, null, 2);
      }

      // Return mock script JSON
      return JSON.stringify({
        title: "大话AI智能体工作流",
        hook: "别再瞎折腾提示词了，这个工具让你直接快人一步！",
        corePoint: "AI工作流是未来的核心生产力",
        segments: [
          {
            role: "hook",
            voiceText: "别再瞎折腾提示词了，这个工具让你直接快人一步！",
            subtitleText: "别再瞎折腾提示词了，这个工具让你直接快人一步！",
            visualIntent: "大字结论卡：【工作流才是未来的核心】",
            evidenceRequired: false,
            estimatedSeconds: 5,
            emphasisWords: ["别再", "快人一步"],
            emotion: "excited",
          },
          {
            role: "evidence",
            voiceText: "注意看，这是我刚才用 Python 写的一个自动化 Agent，它只花了两秒钟就帮我整理好了所有表格。",
            subtitleText: "这是我刚写的自动化 Agent，只花两秒就整理好了表格。",
            visualIntent: "屏录：展示指令输入与表格自动填充的实时画面",
            evidenceRequired: true,
            estimatedSeconds: 8,
            emphasisWords: ["两秒钟", "自动化 Agent"],
            emotion: "neutral",
          },
          {
            role: "conclusion",
            voiceText: "所以结论非常明显，学会用工作流构建应用，比死记硬背提示词重要十倍。点赞关注，下期带你手把手搭一个。",
            subtitleText: "所以，学会构建工作流比死记提示词重要十倍。点赞关注下期手把手带你搭。",
            visualIntent: "大字结论卡：【构建工作流重要十倍】",
            evidenceRequired: false,
            estimatedSeconds: 7,
            emphasisWords: ["重要十倍", "关注"],
            emotion: "excited",
          },
        ],
      }, null, 2);
    }

    return "这是 Mock LLM 生成的通用纯文本内容。";
  }
}

export class MockTTSProvider implements TTSProvider {
  name = "mock-tts";

  generateAudio(text: string, _voiceId: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Estimate duration based on text length: roughly 4 Chinese chars per second
      const chars = text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "").length;
      const duration = Math.max(2, Math.round(chars / 4.2));

      // Use FFmpeg to generate a silent audio track of estimated duration
      const args = [
        "-y",
        "-f", "lavfi",
        "-i", `anullsrc=r=44100:cl=mono`,
        "-t", duration.toString(),
        "-c:a", "aac",
        outputPath
      ];

      const proc = spawn("ffmpeg", args);
      proc.on("close", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`MockTTS: FFmpeg failed to generate audio. Code: ${code}`));
        }
      });
      proc.on("error", (err) => reject(err));
    });
  }
}

export class MockImageProvider implements ImageProvider {
  name = "mock-image";

  generateImage(prompt: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Choose color based on prompt content
      let color = "blue";
      if (prompt.includes("warning") || prompt.includes("danger") || prompt.includes("避坑")) {
        color = "red";
      } else if (prompt.includes("success") || prompt.includes("result") || prompt.includes("结果")) {
        color = "green";
      } else if (prompt.includes("tech") || prompt.includes("concept") || prompt.includes("科普")) {
        color = "black";
      }

      // Use FFmpeg to generate a solid color image
      const args = [
        "-y",
        "-f", "lavfi",
        "-i", `color=c=${color}:s=1080x1920:d=1`,
        "-vframes", "1",
        outputPath
      ];

      const proc = spawn("ffmpeg", args);
      proc.on("close", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`MockImage: FFmpeg failed to generate image. Code: ${code}`));
        }
      });
      proc.on("error", (err) => reject(err));
    });
  }
}
