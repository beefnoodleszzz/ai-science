import { contextBridge, ipcRenderer } from "electron";

export interface DesktopApi {
  platform: string;
  environment: string;
  project: {
    create(input: { name: string }): Promise<{ id: string }>;
    list(): Promise<Array<{ id: string; name: string }>>;
  };
  render: {
    preview(projectId: string): Promise<{ jobId: string }>;
    export(projectId: string): Promise<{ jobId: string }>;
  };
  secrets: {
    upsert(input: { provider: string; key: string }): Promise<{ ok: boolean }>;
  };
  recorder: {
    getSources(): Promise<Array<{ id: string; name: string }>>;
  };
}

export const desktopApi: DesktopApi = {
  platform: process.platform,
  environment: process.env.NODE_ENV || "production",
  project: {
    create: (input) => ipcRenderer.invoke("project:create", input),
    list: () => ipcRenderer.invoke("project:list"),
  },
  render: {
    preview: (projectId) => ipcRenderer.invoke("render:preview", { projectId }),
    export: (projectId) => ipcRenderer.invoke("render:export", { projectId }),
  },
  secrets: {
    upsert: (input) => ipcRenderer.invoke("secrets:upsert", input),
  },
  recorder: {
    getSources: () => ipcRenderer.invoke("recorder:getSources"),
  },
};

contextBridge.exposeInMainWorld("api", desktopApi);

declare global {
  interface Window {
    api: DesktopApi;
  }
}

