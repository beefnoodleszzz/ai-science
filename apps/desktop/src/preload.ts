import { contextBridge } from "electron";

// Expose safe APIs to the React renderer process
contextBridge.exposeInMainWorld("api", {
  platform: process.platform,
  environment: process.env.NODE_ENV || "production",
});
