import { useAutoUpdater } from "./hooks/useAutoUpdater";

function App() {

  const {
    progress,
    updateAvailable,
    updateDownloaded,
    restartApp
  } = useAutoUpdater();

  return (

    <div>
      <h1>Hello World (This is Another Update)</h1>
      {updateAvailable && (

        <div>
          Downloading update...
          {progress.toFixed(0)}%
        </div>

      )}

      {updateDownloaded && (

        <button onClick={restartApp}>
          Restart & Install Update
        </button>

      )}

    </div>

  );
}

export default App;