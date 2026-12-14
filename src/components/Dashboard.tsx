import type { SavedLocationsApi } from '../hooks/useSavedLocations';
import { useWeatherSearch } from '../hooks/useWeatherSearch';
import { ErrorTrigger } from './ErrorTrigger';
import { SavedLocations } from './SavedLocations';
import { SearchBar } from './SearchBar';
import { WeatherCard } from './WeatherCard';

interface DashboardProps {
  saved: SavedLocationsApi;
}

export function Dashboard({ saved }: DashboardProps) {
  const { weatherState, search } = useWeatherSearch();
  const { locations, dispatch, isSaved, save } = saved;

  return (
    <>
      <SearchBar onSearch={search} />
      <div className="dashboard">
        <section aria-label="Результат" className="panel current">
          {weatherState.status === 'idle' && (
            <p className="muted">Введите город, чтобы узнать погоду.</p>
          )}
          {weatherState.status === 'loading' && <output className="loading">Загрузка…</output>}
          {weatherState.status === 'error' && (
            <p role="alert" className="error">
              {weatherState.message}
            </p>
          )}
          {weatherState.status === 'success' && (
            <WeatherCard
              weather={weatherState.weather}
              isSaved={isSaved(weatherState.weather)}
              onSave={() => save(weatherState.weather)}
            />
          )}
        </section>
        <SavedLocations locations={locations} dispatch={dispatch} />
      </div>
      <footer>
        <ErrorTrigger />
      </footer>
    </>
  );
}
