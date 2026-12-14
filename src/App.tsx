import { Dashboard } from './components/Dashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useSavedLocations } from './hooks/useSavedLocations';

export function App() {
  // Saved locations live above the Error Boundary, so «Восстановить» does not drop
  // cities that exist only in memory (e.g. when localStorage is blocked).
  const saved = useSavedLocations();

  return (
    <main>
      <h1>Weather Dashboard</h1>
      {saved.storageFailed && (
        <p role="alert">
          Не удалось сохранить последние изменения. После перезагрузки они могут потеряться.
        </p>
      )}
      <ErrorBoundary>
        <Dashboard saved={saved} />
      </ErrorBoundary>
    </main>
  );
}
