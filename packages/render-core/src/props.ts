import path from "node:path";

type SceneLike = {
  id: string;
  visualType: string;
  assetIds?: string | string[] | null;
};

type AssetLike = {
  id: string;
  type: string;
  filePath: string;
};

const VISUAL_TYPE_ASSET_TYPE: Record<string, string[]> = {
  screen_record: ["screen_record"],
  screenshot: ["screenshot"],
  screenshot_zoom: ["screenshot"],
  ai_image: ["ai_image"],
  ai_video: ["ai_video"],
};

function parseAssetIds(value: string | string[] | null | undefined): string[] {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function resolveSceneAssetPaths<T extends SceneLike>(
  projectWorkspacePath: string,
  scenes: T[],
  assets: AssetLike[],
): Array<T & { assetPath?: string }> {
  return scenes.map((scene) => {
    const explicitIds = parseAssetIds(scene.assetIds);
    const explicitAsset = explicitIds
      .map((id) => assets.find((asset) => asset.id === id))
      .find(Boolean);
    const fallbackAsset = assets.find((asset) => (VISUAL_TYPE_ASSET_TYPE[scene.visualType] || []).includes(asset.type));
    const asset = explicitAsset || fallbackAsset;

    return {
      ...scene,
      assetPath: asset ? path.join(projectWorkspacePath, asset.filePath) : undefined,
    };
  });
}
