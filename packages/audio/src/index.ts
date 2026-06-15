import { spawn } from "child_process";
import { TTSProvider } from "@studio/ai-providers";

/**
 * Synthesizes voice audio for a list of script text pieces using the provided TTS provider.
 * Returns file paths of the generated audio files.
 */
export async function generateTTSForSegments(
  ttsProvider: TTSProvider,
  segments: Array<{ id: string; voiceText: string; emotion?: string }>,
  voiceId: string,
  outputDir: string
): Promise<Array<{ segmentId: string; filePath: string }>> {
  const results: Array<{ segmentId: string; filePath: string }> = [];
  const path = await import("path");

  for (const seg of segments) {
    const filename = `voice_${seg.id}.mp3`;
    const outputPath = path.join(outputDir, filename);

    // Call tts provider
    await ttsProvider.generateAudio(seg.voiceText, voiceId, outputPath);

    results.push({
      segmentId: seg.id,
      filePath: outputPath,
    });
  }

  return results;
}

/**
 * Concat multiple audio files sequentially.
 */
export function concatAudioFiles(
  ffmpegPath: string,
  inputPaths: string[],
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (inputPaths.length === 0) {
      return reject(new Error("No audio files provided for concatenation"));
    }

    const bin = ffmpegPath || "ffmpeg";

    // If only 1 file, copy it directly
    if (inputPaths.length === 1) {
      const proc = spawn(bin, ["-y", "-i", inputPaths[0]!, "-c:a", "aac", outputPath]);
      proc.on("close", (code) => (code === 0 ? resolve() : reject(new Error("FFmpeg copy failed"))));
      return;
    }

    // Otherwise, build the concat filter graph
    const args: string[] = ["-y"];
    for (const p of inputPaths) {
      args.push("-i", p);
    }

    // Build filter complex: [0:a][1:a]...concat=n=N:v=0:a=1[out]
    let filterString = "";
    for (let i = 0; i < inputPaths.length; i++) {
      filterString += `[${i}:a]`;
    }
    filterString += `concat=n=${inputPaths.length}:v=0:a=1[out]`;

    args.push("-filter_complex", filterString, "-map", "[out]", "-c:a", "aac", outputPath);

    const proc = spawn(bin, args);
    let stderr = "";
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg concat audio failed with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}

/**
 * Mix voice and background music, ducking background music to low volume.
 */
export function mixVoiceAndBgm(
  ffmpegPath: string,
  voicePath: string,
  bgmPath: string,
  outputPath: string,
  bgmVolume = 0.12
): Promise<void> {
  return new Promise((resolve, reject) => {
    const bin = ffmpegPath || "ffmpeg";

    // Use filter_complex to scale voice volume (1.5x) and bgm volume (bgmVolume)
    // and mix them together. amix=inputs=2:duration=first (ends when the voice ends)
    const args = [
      "-y",
      "-i", voicePath,
      "-i", bgmPath,
      "-filter_complex", `[0:a]volume=1.4[voice];[1:a]volume=${bgmVolume}[bgm];[voice][bgm]amix=inputs=2:duration=first[out]`,
      "-map", "[out]",
      "-c:a", "aac",
      outputPath
    ];

    const proc = spawn(bin, args);
    let stderr = "";
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg audio mix failed with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}

/**
 * Extract audio duration in seconds by parsing standard FFmpeg -i output.
 */
export function getAudioDuration(ffmpegPath: string, audioPath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const bin = ffmpegPath || "ffmpeg";
    const proc = spawn(bin, ["-i", audioPath]);

    let stderr = "";
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", () => {
      // Look for Duration: HH:MM:SS.cc pattern
      const match = /Duration:\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/i.exec(stderr);
      if (match) {
        const hours = parseInt(match[1]!, 10);
        const minutes = parseInt(match[2]!, 10);
        const seconds = parseInt(match[3]!, 10);
        const centiseconds = parseInt(match[4]!, 10);
        const total = hours * 3600 + minutes * 60 + seconds + centiseconds / 100;
        resolve(total);
      } else {
        // Fallback or parsing error
        resolve(0);
      }
    });

    proc.on("error", (err) => reject(err));
  });
}
export * from "./normalize";

