CREATE INDEX `assets_project_id_idx` ON `assets` (`project_id`);--> statement-breakpoint
CREATE INDEX `assets_hash_idx` ON `assets` (`hash`);--> statement-breakpoint
CREATE INDEX `cost_logs_project_id_idx` ON `cost_logs` (`project_id`);--> statement-breakpoint
CREATE INDEX `publish_packages_project_id_idx` ON `publish_packages` (`project_id`);--> statement-breakpoint
CREATE INDEX `qa_reports_project_id_idx` ON `qa_reports` (`project_id`);--> statement-breakpoint
CREATE INDEX `qa_reports_render_job_id_idx` ON `qa_reports` (`render_job_id`);--> statement-breakpoint
CREATE INDEX `render_jobs_project_id_idx` ON `render_jobs` (`project_id`);--> statement-breakpoint
CREATE INDEX `script_segments_script_id_idx` ON `script_segments` (`script_id`);--> statement-breakpoint
CREATE INDEX `script_segments_project_id_idx` ON `script_segments` (`project_id`);--> statement-breakpoint
CREATE INDEX `scripts_project_id_idx` ON `scripts` (`project_id`);--> statement-breakpoint
CREATE INDEX `sources_project_id_idx` ON `sources` (`project_id`);--> statement-breakpoint
CREATE INDEX `storyboard_scenes_storyboard_id_idx` ON `storyboard_scenes` (`storyboard_id`);--> statement-breakpoint
CREATE INDEX `storyboard_scenes_project_id_idx` ON `storyboard_scenes` (`project_id`);--> statement-breakpoint
CREATE INDEX `storyboard_scenes_segment_id_idx` ON `storyboard_scenes` (`segment_id`);--> statement-breakpoint
CREATE INDEX `storyboards_project_id_idx` ON `storyboards` (`project_id`);--> statement-breakpoint
CREATE INDEX `storyboards_script_id_idx` ON `storyboards` (`script_id`);