import { describe, expect, it } from "vitest";
import { runAutoQA, validatePublishReadiness } from "../../packages/qa/src/index";

const baseProject = {
  id: "project-1",
  title: "AI tool review",
  slug: "ai-tool-review",
  status: "rendered",
  contentType: "tool_review",
  platformTargets: ["douyin"],
  durationTarget: 60,
  workspacePath: "/tmp/project-1",
  createdAt: "2026-06-15T00:00:00.000Z",
  updatedAt: "2026-06-15T00:00:00.000Z",
} as any;

const baseScript = {
  id: "script-1",
  projectId: "project-1",
  version: 1,
  title: "AI tool review",
  hook: "这个 AI 工具不是谁都适合",
  corePoint: "先说结论",
  targetAudience: "AI users",
  tone: "sharp",
  estimatedDuration: 45,
  reviewStatus: "draft",
  segments: [
    {
      id: "seg-1",
      order: 1,
      role: "hook",
      voiceText: "这个 AI 工具不是谁都适合",
      subtitleText: "不是谁都适合",
      visualIntent: "hook card",
      evidenceRequired: false,
      sourceIds: [],
      estimatedSeconds: 5,
      emphasisWords: ["不是"],
      emotion: "serious",
    },
    {
      id: "seg-2",
      order: 2,
      role: "evidence",
      voiceText: "实测结果显示它在长文总结里最强",
      subtitleText: "长文总结最强",
      visualIntent: "screen recording",
      evidenceRequired: true,
      sourceIds: [],
      estimatedSeconds: 20,
      emphasisWords: ["最强"],
      emotion: "neutral",
    },
  ],
} as any;

describe("QA requirement gates", () => {
  it("fails when an evidence-required segment has no source ids", () => {
    const checks = runAutoQA(baseProject, baseScript, [
      {
        id: "asset-1",
        projectId: "project-1",
        type: "screen_record",
        filePath: "screen-records/raw/demo.mp4",
        hash: "abc",
        metadata: {},
        licenseStatus: "owned",
        createdAt: "2026-06-15T00:00:00.000Z",
      },
    ] as any);

    expect(checks).toContainEqual(
      expect.objectContaining({
        name: "来源绑定检查",
        status: "fail",
      }),
    );
  });

  it("blocks publish package creation until human review has passed", () => {
    const result = validatePublishReadiness({
      projectStatus: "rendered",
      titleOptions: ["标题 A", "标题 B"],
      coverOptions: ["covers/cover-a.png", "covers/cover-b.png"],
      checklist: { humanReviewPassed: false },
    });

    expect(result.passed).toBe(false);
    expect(result.errors).toContain("项目必须先通过人工审核，状态应为 qa_passed 或 exported。");
  });

  it("requires two title options and two cover options before publishing", () => {
    const result = validatePublishReadiness({
      projectStatus: "qa_passed",
      titleOptions: ["标题 A"],
      coverOptions: ["covers/cover-a.png"],
      checklist: { humanReviewPassed: true },
    });

    expect(result.passed).toBe(false);
    expect(result.errors).toContain("发布包必须包含至少 2 个标题备选。");
    expect(result.errors).toContain("发布包必须包含至少 2 个封面备选。");
  });
});
