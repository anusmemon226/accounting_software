import { app, BrowserWindow, ipcMain, shell } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import updater from "electron-updater";

const { autoUpdater } = updater;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * =========================================================
 * PATH CONFIGURATION
 * =========================================================
 */

process.env.APP_ROOT = path.join(__dirname, "..");

export const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];

export const MAIN_DIST = path.join(
  process.env.APP_ROOT,
  "dist-electron"
);

export const RENDERER_DIST = path.join(
  process.env.APP_ROOT,
  "dist"
);

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, "public")
  : RENDERER_DIST;

/**
 * =========================================================
 * GLOBALS
 * =========================================================
 */

let win: BrowserWindow | null = null;

const isDev = !!VITE_DEV_SERVER_URL;

/**
 * =========================================================
 * CREATE WINDOW
 * =========================================================
 */

function createWindow(): void {
  win = new BrowserWindow({
    width: 1400,
    height: 900,

    minWidth: 1200,
    minHeight: 700,

    show: false,

    autoHideMenuBar: true,

    icon: path.join(
      process.env.VITE_PUBLIC || "",
      "electron-vite.png"
    ),

    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),

      contextIsolation: true,

      nodeIntegration: false,

      sandbox: false,
    },
  });

  /**
   * Maximize app
   */

  win.maximize();

  /**
   * Show when ready
   */

  win.once("ready-to-show", () => {
    win?.show();
  });

  /**
   * External links open in browser
   */

  win.webContents.setWindowOpenHandler(({ url }) => {

    shell.openExternal(url);

    return { action: "deny" };

  });

  /**
   * Dev vs Production
   */

  if (isDev) {
    win.loadURL(VITE_DEV_SERVER_URL!);

    win.webContents.openDevTools()

  } else {
    win.loadFile(
      path.join(RENDERER_DIST, "index.html")
    );
    win.webContents.openDevTools()
  }

  /**
   * Renderer loaded
   */

  win.webContents.on("did-finish-load", () => {
    win?.webContents.send(
      "main-process-message",
      new Date().toLocaleString()
    );
  });

  /**
   * Cleanup
   */

  win.on("closed", () => {
    win = null;
  });
}

/**
 * =========================================================
 * AUTO UPDATER
 * =========================================================
 */

function setupAutoUpdater(): void {
  /**
   * Production only
   */

  if (isDev) {
    console.log("Auto updater disabled in development");
    return;
  }

  /**
   * Logger
   */

  autoUpdater.logger = console;

  /**
   * Config
   */

  autoUpdater.autoDownload = true;

  autoUpdater.autoInstallOnAppQuit = true;

  /**
   * Events
   */

  autoUpdater.on("checking-for-update", () => {
    console.log("Checking for updates...");
  });

  autoUpdater.on("update-available", (info) => {
    console.log("Update available:", info.version);

    win?.webContents.send(
      "update_available",
      info
    );
  });

  autoUpdater.on("update-not-available", () => {
    console.log("No updates available");

    win?.webContents.send(
      "update_not_available"
    );
  });

  autoUpdater.on(
    "download-progress",
    (progress) => {
      const percent = Math.round(
        progress.percent
      );

      console.log(
        `Download Progress: ${percent}%`
      );

      win?.webContents.send(
        "download_progress",
        percent
      );
    }
  );

  autoUpdater.on("update-downloaded", () => {
    console.log("Update downloaded");

    win?.webContents.send(
      "update_downloaded"
    );
  });

  autoUpdater.on("error", (err) => {
    console.error(
      "Auto updater error:",
      err
    );

    win?.webContents.send(
      "update_error",
      err == null ? "unknown" : err.message
    );
  });

  /**
   * Check after app starts
   */

  setTimeout(() => {
    autoUpdater.checkForUpdatesAndNotify();
  }, 3000);
}

/**
 * =========================================================
 * IPC EVENTS
 * =========================================================
 */

ipcMain.on("restart_app", () => {
  console.log("Restarting app for update");

  autoUpdater.quitAndInstall();
});

/**
 * =========================================================
 * APP EVENTS
 * =========================================================
 */

app.whenReady().then(() => {
  createWindow();

  setupAutoUpdater();

  app.on("activate", () => {
    if (
      BrowserWindow.getAllWindows().length === 0
    ) {
      createWindow();
    }
  });
});

/**
 * =========================================================
 * WINDOW CLOSED
 * =========================================================
 */

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();

    win = null;
  }
});

/**
 * =========================================================
 * SECURITY
 * =========================================================
 */

app.on(
  "web-contents-created",
  (_, contents) => {
    contents.on("will-navigate", (event) => {
      event.preventDefault();
    });
  }
);