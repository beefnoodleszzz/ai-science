import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createPublishAssetFiles } from "../../packages/file-store/src/publish-assets";
import { resolveSceneAssetPaths } from "../../packages/render-core/src/props";

describe("Zero-to-Final production assets", () => {
  it("writes publish package files to the project publish directory", async () => {
    const projectDir = await mkdtemp(path.join(tmpdir(), "publish-assets-"));
    try {
      const result = await createPublishAssetFiles(projectDir, {
        titleOptions: ["标题 A", "标题 B"],
        description: "这是一条可发布视频的简介。",
        tags: ["AI", "效率"],
        checklist: { humanReviewPassed: true, subtitlePerfect: true },
        videoPath: "renders/final.mp4",
        coverPath: "covers/cover-a.png",
      });

      expect(result.titlePath).toBe("publish/title-options.md");
      expect(await readFile(path.join(projectDir, result.titlePath), "utf8")).toContain("1. 标题 A");
      expect(await readFile(path.join(projectDir, result.descriptionPath), "utf8")).toContain("这是一条可发布视频的简介。");
      expect(await readFile(path.join(projectDir, result.tagsPath), "utf8")).toContain("#AI");
      expect(await readFile(path.join(projectDir, result.checklistPath), "utf8")).toContain("humanReviewPassed: true");
      expect(await readFile(path.join(projectDir, result.manifestPath), "utf8")).toContain("renders/final.mp4");
    } finally {
      await rm(projectDir, { recursive: true, force: true });
    }
  });

  it("resolves storyboard scene asset paths from explicit asset ids and visual type fallback", () => {
    const scenes = [
      { id: "scene-1", visualType: "screen_record", assetIds: JSON.stringify(["asset-screen"]) },
      { id: "scene-2", visualType: "screenshot", assetIds: JSON.stringify([]) },
    ];
    const assets = [
      { id: "asset-screen", type: "screen_record", filePath: "screen-records/raw/demo.mp4" },
      { id: "asset-shot", type: "screenshot", filePath: "images/screenshots/demo.png" },
    ];

    const resolved = resolveSceneAssetPaths("/project", scenes, assets);

    expect(resolved[0]?.assetPath).toBe(path.join("/project", "screen-records/raw/demo.mp4"));
    expect(resolved[1]?.assetPath).toBe(path.join("/project", "images/screenshots/demo.png"));
  });
});
