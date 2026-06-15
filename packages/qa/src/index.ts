import { Project, Script, Asset, QACheck } from "@studio/core";

/**
 * Runs automated QA checklist on a project's script and asset bundle.
 */
export function runAutoQA(
  _project: Project,
  script: Script | null,
  assetsList: Asset[]
): QACheck[] {
  const checks: QACheck[] = [];

  // 1. Script Presence Check
  if (!script) {
    checks.push({
      name: "脚本存在性检查",
      category: "content",
      status: "fail",
      message: "未找到有效的脚本文件。请先创建或生成脚本。",
      autoFixAvailable: false,
    });
    return checks;
  }

  checks.push({
    name: "脚本存在性检查",
    category: "content",
    status: "pass",
    message: "成功加载项目结构化口播脚本。",
    autoFixAvailable: false,
  });

  // 2. Duration Check
  const totalSec = script.segments?.reduce((sum, s) => sum + (s.estimatedSeconds || 0), 0) || 0;
  if (totalSec > 120) {
    checks.push({
      name: "视频时长合理度",
      category: "content",
      status: "fail",
      message: `预估时长为 ${totalSec} 秒，超出了短视频的最高 120 秒限制。建议精简文案。`,
      autoFixAvailable: false,
    });
  } else if (totalSec < 30) {
    checks.push({
      name: "视频时长合理度",
      category: "content",
      status: "warning",
      message: `当前预估时长为 ${totalSec} 秒，低于推荐的 45 秒基线。`,
      autoFixAvailable: false,
    });
  } else {
    checks.push({
      name: "视频时长合理度",
      category: "content",
      status: "pass",
      message: `视频预估时长为 ${totalSec} 秒，非常适合短视频流量节奏。`,
      autoFixAvailable: false,
    });
  }

  // 3. Hook Check (First 3 seconds hook card presence)
  const firstSeg = script.segments?.[0];
  if (!firstSeg || firstSeg.role !== "hook") {
    checks.push({
      name: "首帧钩子检查",
      category: "visual",
      status: "warning",
      message: "脚本开头未检测到 'hook' 类型的钩子分段，可能影响开场完播率。",
      autoFixAvailable: false,
    });
  } else {
    checks.push({
      name: "首帧钩子检查",
      category: "visual",
      status: "pass",
      message: "开场具备首帧钩子，结论前置定位清晰。",
      autoFixAvailable: false,
    });
  }

  // 4. Evidence Presence Check
  const hasEvidenceSeg = script.segments?.some((s) => s.role === "evidence" || s.role === "demo" || s.evidenceRequired);
  const screenRecords = assetsList.filter((a) => a.type === "screen_record");

  if (hasEvidenceSeg && screenRecords.length === 0) {
    checks.push({
      name: "实证素材完整性",
      category: "compliance",
      status: "fail",
      message: "脚本需要实操证据，但未导入或录制任何 screen_record (屏录) 证据素材！",
      autoFixAvailable: false,
    });
  } else if (screenRecords.length === 0) {
    checks.push({
      name: "实证素材完整性",
      category: "compliance",
      status: "warning",
      message: "视频缺少实操屏录，可能降低科普可信度，建议补充录屏。",
      autoFixAvailable: false,
    });
  } else {
    checks.push({
      name: "实证素材完整性",
      category: "compliance",
      status: "pass",
      message: `已导入 ${screenRecords.length} 个屏录实操文件，符合证据链闭环。`,
      autoFixAvailable: false,
    });
  }

  // 5. Subtitle Text length check
  let tooLongSubtitles = 0;
  script.segments?.forEach((s) => {
    if (s.subtitleText && s.subtitleText.length > 20) {
      tooLongSubtitles++;
    }
  });

  if (tooLongSubtitles > 0) {
    checks.push({
      name: "单行字幕排版检查",
      category: "subtitle",
      status: "warning",
      message: `检测到有 ${tooLongSubtitles} 处字幕行字数超过 20 字，手机屏幕上可能出现折行或文字遮挡。`,
      autoFixAvailable: true,
    });
  } else {
    checks.push({
      name: "单行字幕排版检查",
      category: "subtitle",
      status: "pass",
      message: "所有字幕字数长度合理，适合移动端排版。",
      autoFixAvailable: false,
    });
  }

  // 6. License Compliance Check
  const unknownAssets = assetsList.filter((a) => a.licenseStatus === "unknown");
  if (unknownAssets.length > 0) {
    checks.push({
      name: "版权及合规性核查",
      category: "compliance",
      status: "warning",
      message: `检测到 ${unknownAssets.length} 处资源为未知版权 (unknown license)。请确保不含侵权音频/图像。`,
      autoFixAvailable: false,
    });
  } else {
    checks.push({
      name: "版权及合规性核查",
      category: "compliance",
      status: "pass",
      message: "所有音视频资产皆声明合规或本地自主生成。",
      autoFixAvailable: false,
    });
  }

  return checks;
}
