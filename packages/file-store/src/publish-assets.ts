import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface PublishAssetInput {
  titleOptions: string[];
  description: string;
  tags: string[];
  checklist: Record<string, unknown>;
  videoPath: string;
  coverPath?: string | null;
}

export interface PublishAssetFiles {
  titlePath: string;
  descriptionPath: string;
  tagsPath: string;
  checklistPath: string;
  manifestPath: string;
}

export async function createPublishAssetFiles(
  projectWorkspacePath: string,
  input: PublishAssetInput,
): Promise<PublishAssetFiles> {
  const publishDir = path.join(projectWorkspacePath, "publish");
  await mkdir(publishDir, { recursive: true });

  const titlePath = path.join("publish", "title-options.md");
  const descriptionPath = path.join("publish", "description.md");
  const tagsPath = path.join("publish", "tags.md");
  const checklistPath = path.join("publish", "publish-checklist.md");
  const manifestPath = path.join("publish", "manifest.json");

  await writeFile(
    path.join(projectWorkspacePath, titlePath),
    input.titleOptions.map((title, index) => `${index + 1}. ${title}`).join("\n") + "\n",
    "utf8",
  );
  await writeFile(path.join(projectWorkspacePath, descriptionPath), `${input.description || ""}\n`, "utf8");
  await writeFile(path.join(projectWorkspacePath, tagsPath), input.tags.map((tag) => `#${tag.replace(/^#/, "")}`).join(" ") + "\n", "utf8");
  await writeFile(
    path.join(projectWorkspacePath, checklistPath),
    Object.entries(input.checklist).map(([key, value]) => `${key}: ${String(value)}`).join("\n") + "\n",
    "utf8",
  );
  await writeFile(
    path.join(projectWorkspacePath, manifestPath),
    JSON.stringify(
      {
        videoPath: input.videoPath,
        coverPath: input.coverPath || null,
        titleOptions: input.titleOptions,
        description: input.description,
        tags: input.tags,
        checklist: input.checklist,
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
    "utf8",
  );

  return { titlePath, descriptionPath, tagsPath, checklistPath, manifestPath };
}
