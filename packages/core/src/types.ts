export type ProjectStatus =
  | "topic_draft"
  | "researching"
  | "research_done"
  | "script_draft"
  | "script_approved"
  | "storyboard_draft"
  | "storyboard_approved"
  | "assets_pending"
  | "assets_ready"
  | "voice_pending"
  | "voice_ready"
  | "subtitle_ready"
  | "render_pending"
  | "rendered"
  | "qa_pending"
  | "qa_passed"
  | "exported"
  | "published"
  | "archived";

export type ContentType =
  | "tool_review"
  | "workflow_tutorial"
  | "case_demo"
  | "concept_explainer"
  | "ai_news_commentary"
  | "comparison"
  | "myth_busting"
  | "developer_lab";

export type PlatformTarget = "douyin" | "bilibili" | "xiaohongshu" | "youtube_shorts";

export interface Project {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  contentType: ContentType;
  platformTargets: PlatformTarget[];
  durationTarget: number;
  workspacePath: string;
  createdAt: string;
  updatedAt: string;
}

export interface Script {
  id: string;
  projectId: string;
  version: number;
  title: string;
  hook: string;
  corePoint: string;
  targetAudience: string;
  tone: "sharp" | "calm" | "excited" | "professional" | "storytelling";
  estimatedDuration: number;
  segments: ScriptSegment[];
  reviewStatus: "draft" | "approved" | "rejected";
}

export interface ScriptSegment {
  id: string;
  order: number;
  role:
    | "hook"
    | "problem"
    | "explanation"
    | "evidence"
    | "demo"
    | "comparison"
    | "conclusion"
    | "cta";
  voiceText: string;
  subtitleText: string;
  visualIntent: string;
  evidenceRequired: boolean;
  sourceIds: string[];
  estimatedSeconds: number;
  emphasisWords: string[];
  emotion: "neutral" | "surprise" | "serious" | "warning" | "excited";
}

export interface Storyboard {
  id: string;
  projectId: string;
  scriptId: string;
  scenes: StoryboardScene[];
}

export type VisualType =
  | "hook_card"
  | "info_card"
  | "screen_record"
  | "screenshot"
  | "comparison_table"
  | "timeline"
  | "ai_image"
  | "ai_video"
  | "facecam"
  | "ending_card";

export interface StoryboardScene {
  id: string;
  segmentId: string;
  order: number;
  startTime: number;
  endTime: number;
  visualType: VisualType;
  templateId: string;
  assetIds: string[];
  layoutConfig: Record<string, any>;
  motionConfig: Record<string, any>;
}

export type AssetType =
  | "screen_record"
  | "screenshot"
  | "ai_image"
  | "ai_video"
  | "voice"
  | "bgm"
  | "sfx"
  | "cover"
  | "source_doc";

export interface Asset {
  id: string;
  projectId: string;
  type: AssetType;
  filePath: string;
  originalFilePath?: string;
  hash: string;
  duration?: number;
  width?: number;
  height?: number;
  metadata: Record<string, any>;
  licenseStatus: "owned" | "generated" | "licensed" | "unknown";
  createdAt: string;
}

export interface QACheck {
  name: string;
  category: "content" | "visual" | "audio" | "subtitle" | "compliance" | "export";
  status: "pass" | "warning" | "fail";
  message: string;
  autoFixAvailable: boolean;
}

export interface QAReport {
  id: string;
  projectId: string;
  renderId: string;
  checks: QACheck[];
  finalStatus: "pass" | "warning" | "fail";
  reviewerNote: string;
}
