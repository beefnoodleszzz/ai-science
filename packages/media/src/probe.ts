import { exec } from "node:child_process";
import { promisify } from "node:util";

const execAsync = promisify(exec);

export type MediaProbe = {
  format: {
    duration?: string;
    bit_rate?: string;
    format_name?: string;
  };
  streams: Array<{
    codec_type?: "video" | "audio" | "subtitle" | string;
    width?: number;
    height?: number;
    r_frame_rate?: string;
    codec_name?: string;
  }>;
};

export async function probeMedia(filePath: string): Promise<MediaProbe> {
  // Safe execution of ffprobe command using double quotes around file path
  const { stdout } = await execAsync(
    `ffprobe -v error -show_format -show_streams -of json "${filePath}"`
  );
  return JSON.parse(stdout) as MediaProbe;
}

export function assertPublishable(probe: MediaProbe) {
  const video = probe.streams.find((s) => s.codec_type === "video");
  const audio = probe.streams.find((s) => s.codec_type === "audio");

  if (!video) throw new Error("缺少视频流 (Missing video stream)");
  if (!audio) throw new Error("缺少音频流 (Missing audio stream)");
  if (!video.width || !video.height) throw new Error("视频分辨率为空 (Video resolution is empty)");
  if (!probe.format.duration) throw new Error("时长为空 (Video duration is empty)");
}
