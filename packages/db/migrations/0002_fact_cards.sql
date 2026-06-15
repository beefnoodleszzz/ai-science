CREATE TABLE `fact_cards` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`claim` text NOT NULL,
	`source_ids` text NOT NULL,
	`evidence_type` text NOT NULL,
	`confidence` text NOT NULL,
	`can_show_on_video` integer DEFAULT true,
	`display_text` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fact_cards_project_id_idx` ON `fact_cards` (`project_id`);
