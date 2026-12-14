import { useEffect, useState } from 'react';
import { fetchCurrentWeather, type CurrentWeather } from '../api';
import type { Units } from '../types';

interface SearchQuery {
  city: string;
  units: Units;
}

export type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; weather: CurrentWeather }
  | { status: 'error'; message: string };

/** Fetches the current weather for each submitted search; a newer search cancels the older one. */
export function useWeatherSearch() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [weatherState, setWeatherState] = useState<WeatherState>({ status: 'idle' });

  function search(city: string, units: Units) {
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

  return { weatherState, search };
}
