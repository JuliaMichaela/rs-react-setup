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
    <li className="saved-row">
      <h3>{name}</h3>
      {weather ? (
        <>
          <p className="temperature">
            {formatTemperature(fromCelsius(weather.tempC, units), units)}
          </p>
          <p className="updated">Обновлено в {formatTime(weather.fetchedAt)}</p>
        </>
      ) : (
        <p className="updated">Погода ещё не загружена.</p>
      )}
      {status === 'loading' && <output className="loading">Обновление…</output>}
      {status === 'error' && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="actions">
        <button
          type="button"
          className="secondary"
          aria-label={`Обновить ${name}`}
          disabled={status === 'loading'}
          onClick={() => dispatch({ type: 'refreshStart', id })}
        >
          Обновить
        </button>
        <button
          type="button"
          className="secondary"
          aria-label={`Удалить ${name}`}
          onClick={() => dispatch({ type: 'remove', id })}
        >
          Удалить
        </button>
      </div>
    </li>
  );
}
