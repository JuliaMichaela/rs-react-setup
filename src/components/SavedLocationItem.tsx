import type { Dispatch } from 'react';
import { useRefreshLocation } from '../hooks/useRefreshLocation';
import type { SavedLocationsAction } from '../savedLocations';
import type { SavedLocation } from '../types';
import { formatTemperature, fromCelsius } from '../units';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, units, weather, status, error } = location;
  useRefreshLocation(location, dispatch);

  return (
    <li>
      <h3>{name}</h3>
      {weather ? (
        <>
          <p>{formatTemperature(fromCelsius(weather.tempC, units), units)}</p>
          <p>Обновлено в {formatTime(weather.fetchedAt)}</p>
        </>
      ) : (
        <p>Погода ещё не загружена.</p>
      )}
      {status === 'loading' && <output>Обновление…</output>}
      {status === 'error' && <p role="alert">{error}</p>}
      <button
        type="button"
        aria-label={`Обновить ${name}`}
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'refreshStart', id })}
      >
        Обновить
      </button>
      <button
        type="button"
        aria-label={`Удалить ${name}`}
        onClick={() => dispatch({ type: 'remove', id })}
      >
        Удалить
      </button>
    </li>
  );
}
