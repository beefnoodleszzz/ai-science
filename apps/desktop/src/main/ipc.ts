import { ipcMain, IpcMainInvokeEvent } from "electron";
import { z } from "zod";
import { upsertSecret } from "@studio/security";
import { getDesktopSources, startDesktopRecording, stopDesktopRecording } from "@studio/recorder";

function assertTrustedSender(event: IpcMainInvokeEvent) {
  const frameUrl = event.senderFrame?.url;
  if (!frameUrl) {
    throw new Error("No sender frame url");
  }
  const trusted =
    frameUrl.startsWith("file://") ||
    frameUrl.startsWith("http://localhost:5173") ||
    frameUrl.startsWith("http://127.0.0.1:5173");

  if (!trusted) {
    throw new Error(`Untrusted IPC sender: ${frameUrl}`);
  }
}

const CreateProjectInput = z.object({
  name: z.string().trim().min(1).max(120),
});

const RenderInput = z.object({
  projectId: z.string(), // can be uuid or string
});

const SecretsUpsertInput = z.object({
  provider: z.string().trim().min(1),
  key: z.string().trim().min(1),
});

const RecorderStartInput = z.object({
  sourceId: z.string().trim().min(1),
  outputPath: z.string().trim().min(1),
  ffmpegPath: z.string().optional(),
  inputFormat: z.string().optional(),
});

const RecorderStopInput = z.object({
  sessionId: z.string().trim().min(1),
});

export function registerIpcHandlers() {
  ipcMain.handle("project:create", async (event, payload) => {
    assertTrustedSender(event);
    const input = CreateProjectInput.parse(payload);
    const res = await fetch("http://127.0.0.1:3001/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: input.name, contentType: "concept_explainer", platformTargets: ["bilibili"], durationTarget: 60 }),
    });
    if (!res.ok) {
      throw new Error(`HTTP API failed: ${res.statusText}`);
    }
    return res.json();
  });

  ipcMain.handle("project:list", async (event) => {
    assertTrustedSender(event);
    const res = await fetch("http://127.0.0.1:3001/projects");
    if (!res.ok) {
      throw new Error(`HTTP API failed: ${res.statusText}`);
    }
    return res.json();
  });

  ipcMain.handle("render:preview", async (event, payload) => {
    assertTrustedSender(event);
    const input = RenderInput.parse(payload);
    const res = await fetch(`http://127.0.0.1:3001/projects/${input.projectId}/render/preview`, {
      method: "POST",
    });
    if (!res.ok) {
      throw new Error(`HTTP API failed: ${res.statusText}`);
    }
    return res.json();
  });

  ipcMain.handle("render:export", async (event, payload) => {
    assertTrustedSender(event);
    const input = RenderInput.parse(payload);
    const res = await fetch(`http://127.0.0.1:3001/projects/${input.projectId}/render/export`, {
      method: "POST",
    });
    if (!res.ok) {
      throw new Error(`HTTP API failed: ${res.statusText}`);
    }
    return res.json();
  });

  ipcMain.handle("secrets:upsert", async (event, payload) => {
    assertTrustedSender(event);
    const input = SecretsUpsertInput.parse(payload);
    await upsertSecret(input.provider, input.key);
    return { ok: true };
  });

  ipcMain.handle("recorder:getSources", async (event) => {
    assertTrustedSender(event);
    return getDesktopSources();
  });

  ipcMain.handle("recorder:start", async (event, payload) => {
    assertTrustedSender(event);
    const input = RecorderStartInput.parse(payload);
    return startDesktopRecording(input);
  });

  ipcMain.handle("recorder:stop", async (event, payload) => {
    assertTrustedSender(event);
    const input = RecorderStopInput.parse(payload);
    return stopDesktopRecording(input.sessionId);
  });
}
