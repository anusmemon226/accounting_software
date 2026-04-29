import { useEffect, useState } from "react";

export function useAutoUpdater() {

    const [progress, setProgress] = useState(0);

    const [updateAvailable, setUpdateAvailable] =
        useState(false);

    const [updateDownloaded, setUpdateDownloaded] =
        useState(false);

    useEffect(() => {

        window.electronAPI.onUpdateAvailable(() => {

            setUpdateAvailable(true);

        });

        window.electronAPI.onDownloadProgress(
            (percent: number) => {

                setProgress(percent);

            }
        );

        window.electronAPI.onUpdateDownloaded(() => {

            setUpdateDownloaded(true);

        });

    }, []);

    const restartApp = () => {

        window.electronAPI.restartApp();

    };

    return {
        progress,
        updateAvailable,
        updateDownloaded,
        restartApp
    };
}