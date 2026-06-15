import { ProjectStatus } from "./types";

const ALLOWED_TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  topic_draft: ["researching", "archived"],
  researching: ["research_done", "topic_draft", "archived"],
  research_done: ["script_draft", "researching", "archived"],
  script_draft: ["script_approved", "research_done", "archived"],
  script_approved: ["storyboard_draft", "script_draft", "archived"],
  storyboard_draft: ["storyboard_approved", "script_approved", "archived"],
  storyboard_approved: ["assets_pending", "storyboard_draft", "archived"],
  assets_pending: ["assets_ready", "storyboard_approved", "archived"],
  assets_ready: ["voice_pending", "assets_pending", "archived"],
  voice_pending: ["voice_ready", "assets_ready", "archived"],
  voice_ready: ["subtitle_ready", "qa_pending", "voice_pending", "archived"],
  subtitle_ready: ["render_pending", "voice_ready", "archived"],
  render_pending: ["rendered", "subtitle_ready", "archived"],
  rendered: ["qa_pending", "render_pending", "archived"],
  qa_pending: ["qa_passed", "render_pending", "archived"],
  qa_passed: ["exported", "qa_pending", "archived"],
  exported: ["published", "qa_passed", "archived"],
  published: ["archived"],
  archived: ["topic_draft"] // Can be restored
};

/**
 * Validates whether a project status transition is permitted.
 */
export function canTransition(from: ProjectStatus, to: ProjectStatus): boolean {
  if (from === to) return true;
  const nextStates = ALLOWED_TRANSITIONS[from];
  return nextStates ? nextStates.includes(to) : false;
}

/**
 * Gets the next list of valid statuses from the current status.
 */
export function getNextValidStatuses(current: ProjectStatus): ProjectStatus[] {
  return ALLOWED_TRANSITIONS[current] || [];
}
