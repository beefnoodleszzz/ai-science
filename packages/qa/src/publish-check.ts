import { promises as fs } from "node:fs";
import { probeMedia, assertPublishable } from "@studio/media";

export interface PublishQAReport {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Runs validation checks on the final exported video and cover image right before publishing.
 */
export async function runPublishQA(
  videoPath: string,
  coverPath?: string | null
): Promise<PublishQAReport> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Validate video file exists
  try {
    await fs.access(videoPath);
  } catch {
    errors.push(`Video file not found at path: ${videoPath}`);
    return { passed: false, errors, warnings };
  }

  // 2. Perform ffprobe validation checks
  try {
    const probe = await probeMedia(videoPath);
    assertPublishable(probe);
  } catch (err: any) {
    errors.push(`Video container/stream validation failed: ${err.message}`);
  }

  // 3. Validate cover image exists (if provided)
  if (coverPath) {
    try {
      await fs.access(coverPath);
    } catch {
      warnings.push(`Cover image specified but not found at: ${coverPath}`);
    }
  } else {
    warnings.push("No cover image specified for this publish package.");
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
  };
}
