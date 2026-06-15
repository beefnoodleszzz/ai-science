import { desktopCapturer } from "electron";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";

export interface CaptureSource {
  id: string;
  name: string;
}

/**
 * Retrieves available screen/window capture sources.
 * Employs zero-size thumbnail constraints to minimize memory and CPU overhead.
 */
export async function getDesktopSources(): Promise<CaptureSource[]> {
  if (typeof desktopCapturer === "undefined") {
    throw new Error("desktopCapturer is only available in Electron runtime processes.");
  }

  const sources = await desktopCapturer.getSources({
    types: ["screen", "window"],
    thumbnailSize: { width: 0, height: 0 },
  });

  return sources.map((src: any) => ({
    id: src.id,
    name: src.name,
  }));
}

export interface RecordingSession {
  id: string;
  sourceId: string;
  outputPath: string;
  startedAt: string;
}

const activeRecordings = new Map<string, RecordingSession & { process: ChildProcessWithoutNullStreams }>();

export function startDesktopRecording(input: {
  sourceId: string;
  outputPath: string;
  ffmpegPath?: string;
  inputFormat?: string;
}): RecordingSession {
  if (!input.sourceId.trim()) {
    throw new Error("sourceId is required.");
  }
  if (!input.outputPath.trim()) {
    throw new Error("outputPath is required.");
  }

  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const bin = input.ffmpegPath || "ffmpeg";
  const format = input.inputFormat || "avfoundation";
  const args = ["-y", "-f", format, "-i", input.sourceId, "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", input.outputPath];
  const proc = spawn(bin, args);
  const session: RecordingSession = {
    id,
    sourceId: input.sourceId,
    outputPath: input.outputPath,
    startedAt: new Date().toISOString(),
  };

  activeRecordings.set(id, { ...session, process: proc });
  proc.on("close", () => {
    activeRecordings.delete(id);
  });

  return session;
}

export function stopDesktopRecording(sessionId: string): RecordingSession {
  const session = activeRecordings.get(sessionId);
  if (!session) {
    throw new Error(`Recording session not found: ${sessionId}`);
  }
  session.process.kill("SIGINT");
  activeRecordings.delete(sessionId);
  const { process: _process, ...publicSession } = session;
  return publicSession;
}
