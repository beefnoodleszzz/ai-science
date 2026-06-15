import * as fs from "fs/promises";
import * as path from "path";
import * as crypto from "crypto";
import { createReadStream } from "fs";

/**
 * Creates the standard workspace structure for a single project inside a given workspace path.
 * Returns the absolute path of the created project workspace.
 */
export async function createProjectWorkspace(basePath: string, dateSlug: string): Promise<string> {
  const projectPath = path.resolve(basePath, "projects", dateSlug);

  const subdirectories = [
    "sources",
    "scripts",
    "storyboard",
    path.join("screen-records", "raw"),
    path.join("screen-records", "clips"),
    path.join("screen-records", "annotations"),
    path.join("images", "generated"),
    path.join("images", "screenshots"),
    path.join("images", "edited"),
    path.join("audio", "voice"),
    path.join("audio", "bgm"),
    path.join("audio", "mixed"),
    "subtitles",
    "renders",
    "covers",
    "publish",
    "qa",
  ];

  for (const sub of subdirectories) {
    const targetDir = path.join(projectPath, sub);
    await fs.mkdir(targetDir, { recursive: true });
  }

  // Create an initial empty project.json metadata file
  const metadataPath = path.join(projectPath, "project.json");
  try {
    await fs.access(metadataPath);
  } catch {
    await fs.writeFile(
      metadataPath,
      JSON.stringify({ dateSlug, created_at: new Date().toISOString() }, null, 2),
      "utf8"
    );
  }

  return projectPath;
}

/**
 * Computes the SHA-256 hash of a file at the given path.
 */
export function getFileHash(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = createReadStream(filePath);

    stream.on("data", (data: Buffer | string) => hash.update(data));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", (err: Error) => reject(err));
  });
}

/**
 * Copies a file to a specific destination in the project workspace, generating a hash first.
 */
export async function importAssetToProject(
  srcPath: string,
  projectWorkspacePath: string,
  destRelativePath: string
): Promise<{ filePath: string; hash: string }> {
  const hash = await getFileHash(srcPath);
  const ext = path.extname(srcPath);
  const destFilename = `${hash}${ext}`;
  const destDir = path.join(projectWorkspacePath, destRelativePath);
  
  await fs.mkdir(destDir, { recursive: true });
  const finalDestPath = path.join(destDir, destFilename);
  
  await fs.copyFile(srcPath, finalDestPath);
  return {
    filePath: path.relative(projectWorkspacePath, finalDestPath),
    hash,
  };
}

export * from "./publish-assets";
