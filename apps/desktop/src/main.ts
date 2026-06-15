import { app, BrowserWindow } from "electron";
import * as path from "path";
import { spawn, ChildProcess } from "child_process";

let mainWindow: BrowserWindow | null = null;
let apiProcess: ChildProcess | null = null;

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

function startApiServer() {
  const apiDir = path.resolve(__dirname, "../../local-api");
  
  if (isDev) {
    console.log("Starting Local API Server in development mode...");
    apiProcess = spawn("pnpm", ["dev"], {
      cwd: apiDir,
      shell: true,
      stdio: "inherit",
    });
  } else {
    console.log("Starting Local API Server in production mode...");
    const startScript = path.join(apiDir, "dist/index.js");
    apiProcess = spawn("node", [startScript], {
      cwd: apiDir,
      shell: true,
      stdio: "inherit",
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
    },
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

app.whenReady().then(() => {
  startApiServer();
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
