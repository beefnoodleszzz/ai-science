import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  status: text("status").notNull(),
  contentType: text("content_type").notNull(),
  platformTargets: text("platform_targets").notNull(), // JSON array string
  durationTarget: integer("duration_target").notNull(),
  workspacePath: text("workspace_path").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const sources = sqliteTable("sources", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  url: text("url"),
  sourceType: text("source_type").notNull(),
  content: text("content"),
  summary: text("summary"),
  credibilityLevel: text("credibility_level"),
  createdAt: text("created_at").notNull(),
});

export const scripts = sqliteTable("scripts", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  version: integer("version").notNull(),
  title: text("title").notNull(),
  hook: text("hook").notNull(),
  corePoint: text("core_point").notNull(),
  targetAudience: text("target_audience"),
  tone: text("tone"),
  estimatedDuration: integer("estimated_duration"),
  reviewStatus: text("review_status").notNull(),
  createdAt: text("created_at").notNull(),
});

export const scriptSegments = sqliteTable("script_segments", {
  id: text("id").primaryKey(),
  scriptId: text("script_id").notNull(),
  projectId: text("project_id").notNull(),
  segmentOrder: integer("segment_order").notNull(),
  role: text("role").notNull(),
  voiceText: text("voice_text").notNull(),
  subtitleText: text("subtitle_text").notNull(),
  visualIntent: text("visual_intent"),
  evidenceRequired: integer("evidence_required", { mode: "boolean" }).default(false),
  sourceIds: text("source_ids"), // JSON array string
  estimatedSeconds: integer("estimated_seconds"),
  emphasisWords: text("emphasis_words"), // JSON array string
  emotion: text("emotion"),
});

export const storyboards = sqliteTable("storyboards", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  scriptId: text("script_id").notNull(),
  version: integer("version").notNull(),
  status: text("status").notNull(),
  createdAt: text("created_at").notNull(),
});

export const storyboardScenes = sqliteTable("storyboard_scenes", {
  id: text("id").primaryKey(),
  storyboardId: text("storyboard_id").notNull(),
  projectId: text("project_id").notNull(),
  segmentId: text("segment_id").notNull(),
  sceneOrder: integer("scene_order").notNull(),
  startTime: real("start_time"),
  endTime: real("end_time"),
  visualType: text("visual_type").notNull(),
  templateId: text("template_id"),
  assetIds: text("asset_ids"), // JSON array string
  layoutConfig: text("layout_config"), // JSON configuration string
  motionConfig: text("motion_config"), // JSON configuration string
});

export const assets = sqliteTable("assets", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  type: text("type").notNull(),
  filePath: text("file_path").notNull(),
  originalFilePath: text("original_file_path"),
  hash: text("hash").notNull(),
  duration: real("duration"),
  width: integer("width"),
  height: integer("height"),
  metadata: text("metadata"), // JSON configuration string
  licenseStatus: text("license_status"),
  createdAt: text("created_at").notNull(),
});

export const renderJobs = sqliteTable("render_jobs", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  status: text("status").notNull(),
  renderType: text("render_type").notNull(),
  progress: real("progress").default(0),
  errorMessage: text("error_message"),
  outputPath: text("output_path"),
  startedAt: text("started_at"),
  finishedAt: text("finished_at"),
  createdAt: text("created_at").notNull(),
});

export const qaReports = sqliteTable("qa_reports", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  renderJobId: text("render_job_id").notNull(),
  finalStatus: text("final_status").notNull(),
  checksJson: text("checks_json").notNull(), // JSON array string
  reviewerNote: text("reviewer_note"),
  createdAt: text("created_at").notNull(),
});

export const publishPackages = sqliteTable("publish_packages", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  platform: text("platform").notNull(),
  videoPath: text("video_path").notNull(),
  coverPath: text("cover_path"),
  titleOptions: text("title_options"), // JSON array string
  description: text("description"),
  tags: text("tags"), // JSON array string
  checklistJson: text("checklist_json"), // JSON checklist string
  exportedAt: text("exported_at").notNull(),
});

export const providerConfigs = sqliteTable("provider_configs", {
  id: text("id").primaryKey(),
  providerType: text("provider_type").notNull(),
  providerName: text("provider_name").notNull(),
  configJson: text("config_json").notNull(), // JSON configuration string
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const costLogs = sqliteTable("cost_logs", {
  id: text("id").primaryKey(),
  projectId: text("project_id"),
  providerName: text("provider_name").notNull(),
  taskType: text("task_type").notNull(),
  inputUnits: real("input_units"),
  outputUnits: real("output_units"),
  estimatedCost: real("estimated_cost"),
  createdAt: text("created_at").notNull(),
});
