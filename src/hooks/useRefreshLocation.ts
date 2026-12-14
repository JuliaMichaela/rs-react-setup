import { useEffect, type Dispatch } from 'react';
import { fetchWeatherAt } from '../api';
import type { SavedLocationsAction } from '../savedLocations';
import type { SavedLocation } from '../types';
import { toCelsius } from '../units';

/**
 * Runs a card's refresh while its status is 'loading', with its saved coordinates and units.
 * Removing the card unmounts it, and the cleanup aborts the request.
 */
export function useRefreshLocation(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
) {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }
    const controller = new AbortController();
    fetchWeatherAt(latitude, longitude, units, controller.signal)
      .then(({ temperature, code }) => {
        if (!controller.signal.aborted) {
          const fresh = { tempC: toCelsius(temperature, units), code, fetchedAt: Date.now() };
          dispatch({ type: 'refreshSuccess', id, weather: fresh });
        }
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          const message = reason instanceof Error ? reason.message : 'Не удалось обновить погоду.';
          dispatch({ type: 'refreshError', id, error: message });
        }
      });
    return () => controller.abort();
  }, [id, latitude, longitude, units, status, dispatch]);
}
