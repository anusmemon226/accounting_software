export { };

declare global {
    interface Window {
        electronAPI: {
            onUpdateAvailable: (
                callback: (data: any) => void
            ) => void;

            onUpdateNotAvailable: (
                callback: () => void
            ) => void;

            onDownloadProgress: (
                callback: (
                    percent: number
                ) => void
            ) => void;

            onUpdateDownloaded: (
                callback: () => void
            ) => void;

            onUpdateError: (
                callback: (
                    message: string
                ) => void
            ) => void;

            restartApp: () => void;

            send: (
                channel: string,
                data?: any
            ) => void;

            invoke: (
                channel: string,
                data?: any
            ) => Promise<any>;

            on: (
                channel: string,
                callback: (
                    ...args: any[]
                ) => void
            ) => void;

            removeAllListeners: (
                channel: string
            ) => void;
        };
    }
}