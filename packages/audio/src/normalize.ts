import { exec } from "node:child_process";
import { promisify } from "node:util";

const execAsync = promisify(exec);

/**
 * Normalizes speech loudness using the double-pass EBU R128 loudnorm filter.
 */
export async function normalizeSpeech(inFile: string, outFile: string): Promise<void> {
  // Pass 1: Analyze input speech audio
  const analyzeCmd = `ffmpeg -i "${inFile}" -af "loudnorm=I=-16:LRA=11:TP=-1.5:print_format=json" -f null -`;
  let stderr = "";
  try {
    const { stderr: errOutput } = await execAsync(analyzeCmd);
    stderr = errOutput;
  } catch (err: any) {
    stderr = err.stderr || err.message;
  }

  const match = stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/m);
  if (!match) {
    throw new Error("loudnorm pass 1 analysis failed to parse JSON output from FFmpeg. Output:\n" + stderr);
  }

  const stats = JSON.parse(match[0]);

  // Pass 2: Apply 2nd pass linear normalization using analyzed metrics
  const filter =
    `loudnorm=I=-16:LRA=11:TP=-1.5:` +
    `measured_I=${stats.input_i}:` +
    `measured_LRA=${stats.input_lra}:` +
    `measured_TP=${stats.input_tp}:` +
    `measured_thresh=${stats.input_thresh}:` +
    `offset=${stats.target_offset}:linear=true:print_format=summary`;

  const applyCmd = `ffmpeg -y -i "${inFile}" -af "${filter}" "${outFile}"`;
  await execAsync(applyCmd);
}
