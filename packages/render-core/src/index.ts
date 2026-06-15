import { spawn } from "child_process";

/**
 * Triggers video rendering using the Remotion CLI.
 * Parses stdout to calculate progress.
 */
export function renderRemotionVideo(
  entryPoint: string,
  compositionId: string,
  propsPath: string,
  outputPath: string,
  onProgress?: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Command: npx remotion render <entryPoint> <compositionId> <outputPath> --props=<propsPath> -y
    const args = [
      "remotion",
      "render",
      entryPoint,
      compositionId,
      outputPath,
      `--props=${propsPath}`,
      "-y"
    ];

    const proc = spawn("npx", args, { shell: true });

    let stderr = "";
    proc.stdout.on("data", (data) => {
      const line = data.toString();
      // Look for progress pattern: e.g. "Rendered 15% (35/200 frames)"
      const match = /(\d+)%/i.exec(line);
      if (match && match[1] && onProgress) {
        onProgress(parseInt(match[1], 10));
      }
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        if (onProgress) onProgress(100);
        resolve();
      } else {
        reject(new Error(`Remotion CLI render failed with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}

/**
 * Compress the final video using FFmpeg.
 */
export function compressVideo(
  ffmpegPath: string,
  inputPath: string,
  outputPath: string,
  crf = 24
): Promise<void> {
  return new Promise((resolve, reject) => {
    const bin = ffmpegPath || "ffmpeg";
    // CRF 24-28 is standard for high compression on web
    const args = [
      "-y",
      "-i", inputPath,
      "-vcodec", "libx264",
      "-crf", crf.toString(),
      "-preset", "faster",
      "-acodec", "aac",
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
        reject(new Error(`FFmpeg video compression failed with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}

export function extractCoverFrame(
  ffmpegPath: string,
  inputPath: string,
  outputPath: string,
  timestamp = "00:00:01"
): Promise<void> {
  return new Promise((resolve, reject) => {
    const bin = ffmpegPath || "ffmpeg";
    const args = [
      "-y",
      "-ss", timestamp,
      "-i", inputPath,
      "-frames:v", "1",
      "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
      outputPath,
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
        reject(new Error(`FFmpeg cover extraction failed with code ${code}. Stderr: ${stderr}`));
      }
    });
  });
}
export * from "./render-queue";
export * from "./props";
