import type { SavedLocation, Units } from './types';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard.saved-locations';

type Weather = NonNullable<SavedLocation['weather']>;

export type SavedLocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refreshStart'; id: string }
  | { type: 'refreshSuccess'; id: string; weather: Weather }
  | { type: 'refreshError'; id: string; error: string };

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  // Only items still in the list are updated: a late result for a removed city is a no-op.
  return state.map((location) => (location.id === id ? update(location) : location));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add':
      return state.some((location) => location.id === action.location.id)
        ? state
        : [...state, action.location];
    case 'remove':
      return state.filter((location) => location.id !== action.id);
    case 'refreshStart':
      return updateItem(state, action.id, (location) => ({
        ...location,
        status: 'loading',
        error: undefined,
      }));
    case 'refreshSuccess':
      return updateItem(state, action.id, (location) => ({
        ...location,
        weather: action.weather,
        status: 'success',
        error: undefined,
      }));
    case 'refreshError':
      return updateItem(state, action.id, (location) => ({
        ...location,
        status: 'error',
        error: action.error,
      }));
    default:
      return state;
  }
}

export function savedLocationId(latitude: number, longitude: number, units: Units): string {
  return `${latitude},${longitude},${units}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseWeather(value: unknown): Weather | undefined {
  if (
    isRecord(value) &&
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  ) {
    return { tempC: value.tempC, code: value.code, fetchedAt: value.fetchedAt };
  }
  return undefined;
}

function parseLocation(value: unknown): SavedLocation | undefined {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.latitude !== 'number' ||
    typeof value.longitude !== 'number' ||
    (value.units !== 'metric' && value.units !== 'imperial')
  ) {
    return undefined;
  }
  const weather = parseWeather(value.weather);
  return {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    units: value.units,
    ...(weather && { weather }),
    // A request cut off by a reload is not resumed: the item goes back to its last known state.
    status: weather ? 'success' : 'idle',
  };
}

/**
 * Turns data read from storage into a valid list, dropping anything malformed.
 * Ids must be unique (they are React keys and action targets): the first valid item
 * with a given id is kept, later duplicates are dropped. A malformed item does not
 * claim its id, so a valid item with the same id after it is still accepted.
 */
export function parseSavedLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seenIds = new Set<string>();
  return value.flatMap((item) => {
    const location = parseLocation(item);
    if (!location || seenIds.has(location.id)) {
      return [];
    }
    seenIds.add(location.id);
    return [location];
  });
}
