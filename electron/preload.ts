import { ipcRenderer, contextBridge } from "electron";

/**
 * =========================================================
 * SAFE ELECTRON API
 * =========================================================
 */

contextBridge.exposeInMainWorld(
  "electronAPI",
  {
    /**
     * =====================================================
     * AUTO UPDATE EVENTS
     * =====================================================
     */

    onUpdateAvailable: (
      callback: (data: any) => void
    ) => {
      ipcRenderer.on(
        "update_available",
        (_, data) => {
          callback(data);
        }
      );
    },

    onUpdateNotAvailable: (
      callback: () => void
    ) => {
      ipcRenderer.on(
        "update_not_available",
        () => {
          callback();
        }
      );
    },

    onDownloadProgress: (
      callback: (percent: number) => void
    ) => {
      ipcRenderer.on(
        "download_progress",
        (_, percent) => {
          callback(percent);
        }
      );
    },

    onUpdateDownloaded: (
      callback: () => void
    ) => {
      ipcRenderer.on(
        "update_downloaded",
        () => {
          callback();
        }
      );
    },

    onUpdateError: (
      callback: (message: string) => void
    ) => {
      ipcRenderer.on(
        "update_error",
        (_, message) => {
          callback(message);
        }
      );
    },

    /**
     * =====================================================
     * INSTALL UPDATE
     * =====================================================
     */

    restartApp: () => {
      ipcRenderer.send("restart_app");
    },

    /**
     * =====================================================
     * GENERIC IPC
     * =====================================================
     */

    send: (
      channel: string,
      data?: any
    ) => {
      ipcRenderer.send(channel, data);
    },

    invoke: (
      channel: string,
      data?: any
    ) => {
      return ipcRenderer.invoke(
        channel,
        data
      );
    },

    on: (channel: string, callback: any) => {
      ipcRenderer.on(channel, callback);
    },

    removeAllListeners: (
      channel: string
    ) => {
      ipcRenderer.removeAllListeners(
        channel
      );
    },
  }
);