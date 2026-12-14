import { useEffect, useState } from 'react';
import { fetchCurrentWeather, type CurrentWeather } from './api';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';

interface SearchQuery {
  city: string;
  units: Units;
}

type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; weather: CurrentWeather }
  | { status: 'error'; message: string };

const unitsLabel: Record<Units, string> = {
  metric: '°C',
  imperial: '°F',
};

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [weatherState, setWeatherState] = useState<WeatherState>({ status: 'idle' });

  function handleSearch(city: string, units: Units) {
    setQuery({ city, units });
    setWeatherState({ status: 'loading' });
  }

  useEffect(() => {
    if (!query) {
      return;
    }
    const controller = new AbortController();
    fetchCurrentWeather(query.city, query.units, controller.signal)
      .then((weather) => {
        if (!controller.signal.aborted) {
          setWeatherState({ status: 'success', weather });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          const message = error instanceof Error ? error.message : 'Что-то пошло не так.';
          setWeatherState({ status: 'error', message });
        }
      });
    return () => controller.abort();
  }, [query]);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      <section aria-label="Результат">
        {weatherState.status === 'idle' && <p>Введите город, чтобы узнать погоду.</p>}
        {weatherState.status === 'loading' && <output>Загрузка…</output>}
        {weatherState.status === 'error' && <p role="alert">{weatherState.message}</p>}
        {weatherState.status === 'success' && (
          <>
            <h2>{weatherState.weather.name}</h2>
            <p>
              {Math.round(weatherState.weather.temperature)}
              {unitsLabel[weatherState.weather.units]}
            </p>
          </>
        )}
      </section>
    </main>
  );
}
