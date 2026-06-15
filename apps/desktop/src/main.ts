import { app, BrowserWindow } from "electron";
import * as path from "path";
import { spawn, ChildProcess } from "child_process";
import { registerIpcHandlers } from "./main/ipc";
import { readSecret } from "@studio/security";

let mainWindow: BrowserWindow | null = null;
let apiProcess: ChildProcess | null = null;

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

async function startApiServer() {
  const apiDir = path.resolve(__dirname, "../../local-api");
  
  let openaiKey = "";
  let geminiKey = "";
  try {
    openaiKey = await readSecret("openai") || "";
    geminiKey = await readSecret("gemini") || "";
  } catch (err) {
    console.error("Failed to read secrets from safe storage:", err);
  }

  const env = {
    ...process.env,
    OPENAI_API_KEY: openaiKey,
    GEMINI_API_KEY: geminiKey,
  };

  if (isDev) {
    console.log("Starting Local API Server in development mode...");
    apiProcess = spawn("pnpm", ["dev"], {
      cwd: apiDir,
      shell: true,
      stdio: "inherit",
      env,
    });
  } else {
    console.log("Starting Local API Server in production mode...");
    const startScript = path.join(apiDir, "dist/index.js");
    apiProcess = spawn("node", [startScript], {
      cwd: apiDir,
      shell: true,
      stdio: "inherit",
      env,
    });
  }

  apiProcess.on("error", (err) => {
    console.error("Failed to start API server:", err);
  });

  apiProcess.on("exit", (code) => {
    console.log(`API server exited with code ${code}`);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  mainWindow.webContents.on("will-navigate", (event, url) => {
    try {
      const parsedUrl = new URL(url);
      const isLocalFile = parsedUrl.protocol === "file:";
      const isAllowedDevOrigin = parsedUrl.origin === "http://localhost:5173" || parsedUrl.origin === "http://127.0.0.1:5173";
      if (!isLocalFile && !isAllowedDevOrigin) {
        event.preventDefault();
      }
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  if (isDev) {
    // Load Vite dev server
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    // Load built React index.html
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  registerIpcHandlers();
  await startApiServer();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("will-quit", () => {
  if (apiProcess) {
    console.log("Killing API server process...");
    apiProcess.kill();
  }
});
