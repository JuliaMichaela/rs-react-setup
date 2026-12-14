import { useReducer } from 'react';
import type { CurrentWeather } from '../api';
import {
  parseSavedLocations,
  SAVED_LOCATIONS_KEY,
  savedLocationId,
  savedLocationsReducer,
} from '../savedLocations';
import { toCelsius } from '../units';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';

function loadSavedLocations(key: string) {
  return parseSavedLocations(readLocalStorage(key));
}

/** Saved locations kept in a reducer and persisted to localStorage. */
export type SavedLocationsApi = ReturnType<typeof useSavedLocations>;

export function useSavedLocations() {
  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    SAVED_LOCATIONS_KEY,
    loadSavedLocations,
  );
  const storageFailed = useLocalStorage(SAVED_LOCATIONS_KEY, locations);

  function isSaved(weather: CurrentWeather) {
    const id = savedLocationId(weather.latitude, weather.longitude, weather.units);
    return locations.some((location) => location.id === id);
  }

  function save(weather: CurrentWeather) {
    dispatch({
      type: 'add',
      location: {
        id: savedLocationId(weather.latitude, weather.longitude, weather.units),
        name: weather.name,
        latitude: weather.latitude,
        longitude: weather.longitude,
        units: weather.units,
        weather: {
          tempC: toCelsius(weather.temperature, weather.units),
          code: weather.code,
          fetchedAt: weather.fetchedAt,
        },
        status: 'success',
      },
    });
  }

  return { locations, dispatch, isSaved, save, storageFailed };
}
