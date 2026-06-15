CREATE TABLE `assets` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`type` text NOT NULL,
	`file_path` text NOT NULL,
	`original_file_path` text,
	`hash` text NOT NULL,
	`duration` real,
	`width` integer,
	`height` integer,
	`metadata` text,
	`license_status` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cost_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text,
	`provider_name` text NOT NULL,
	`task_type` text NOT NULL,
	`input_units` real,
	`output_units` real,
	`estimated_cost` real,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`status` text NOT NULL,
	`content_type` text NOT NULL,
	`platform_targets` text NOT NULL,
	`duration_target` integer NOT NULL,
	`workspace_path` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `provider_configs` (
	`id` text PRIMARY KEY NOT NULL,
	`provider_type` text NOT NULL,
	`provider_name` text NOT NULL,
	`config_json` text NOT NULL,
	`enabled` integer DEFAULT true,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `publish_packages` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`platform` text NOT NULL,
	`video_path` text NOT NULL,
	`cover_path` text,
	`title_options` text,
	`description` text,
	`tags` text,
	`checklist_json` text,
	`exported_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `qa_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`render_job_id` text NOT NULL,
	`final_status` text NOT NULL,
	`checks_json` text NOT NULL,
	`reviewer_note` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `render_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`status` text NOT NULL,
	`render_type` text NOT NULL,
	`progress` real DEFAULT 0,
	`error_message` text,
	`output_path` text,
	`started_at` text,
	`finished_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `script_segments` (
	`id` text PRIMARY KEY NOT NULL,
	`script_id` text NOT NULL,
	`project_id` text NOT NULL,
	`segment_order` integer NOT NULL,
	`role` text NOT NULL,
	`voice_text` text NOT NULL,
	`subtitle_text` text NOT NULL,
	`visual_intent` text,
	`evidence_required` integer DEFAULT false,
	`source_ids` text,
	`estimated_seconds` integer,
	`emphasis_words` text,
	`emotion` text
);
--> statement-breakpoint
CREATE TABLE `scripts` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`version` integer NOT NULL,
	`title` text NOT NULL,
	`hook` text NOT NULL,
	`core_point` text NOT NULL,
	`target_audience` text,
	`tone` text,
	`estimated_duration` integer,
	`review_status` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sources` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`title` text NOT NULL,
	`url` text,
	`source_type` text NOT NULL,
	`content` text,
	`summary` text,
	`credibility_level` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `storyboard_scenes` (
	`id` text PRIMARY KEY NOT NULL,
	`storyboard_id` text NOT NULL,
	`project_id` text NOT NULL,
	`segment_id` text NOT NULL,
	`scene_order` integer NOT NULL,
	`start_time` real,
	`end_time` real,
	`visual_type` text NOT NULL,
	`template_id` text,
	`asset_ids` text,
	`layout_config` text,
	`motion_config` text
);
--> statement-breakpoint
CREATE TABLE `storyboards` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`script_id` text NOT NULL,
	`version` integer NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL
);
