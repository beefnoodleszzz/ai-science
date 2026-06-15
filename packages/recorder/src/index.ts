import { spawn } from "child_process";

export interface CropConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Clips a portion of an input video from startTime to endTime, and optionally crops it.
 * Uses system FFmpeg.
 */
export function processVideoClip(
  ffmpegPath: string,
  inputPath: string,
  outputPath: string,
  startTime: number,
  endTime: number,
  crop?: CropConfig
): Promise<void> {
  return new Promise((resolve, reject) => {
    const args: string[] = ["-y", "-ss", startTime.toString(), "-to", endTime.toString(), "-i", inputPath];

    if (crop) {
      // ffmpeg crop syntax: crop=w:h:x:y
      args.push("-vf", `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`);
    }

    // Use standard h264 and aac
    args.push("-c:v", "libx264", "-c:a", "aac", outputPath);

    const bin = ffmpegPath || "ffmpeg";
    const proc = spawn(bin, args);

    let stderr = "";
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`ffmpeg exited with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}

/**
 * Check if ffmpeg is available in system path.
 */
export async function isFfmpegAvailable(ffmpegPath?: string): Promise<boolean> {
  return new Promise((resolve) => {
    const bin = ffmpegPath || "ffmpeg";
    const proc = spawn(bin, ["-version"]);
    proc.on("close", (code) => {
      resolve(code === 0);
    });
    proc.on("error", () => {
      resolve(false);
    });
  });
}

export * from "./desktop-capture";
