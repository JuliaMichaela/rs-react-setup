import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../savedLocations';
import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section aria-label="Сохранённые города" className="panel saved">
      <h2>Сохранённые города</h2>
      {locations.length === 0 ? (
        <p className="muted">Здесь появятся города, которые вы сохраните.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
