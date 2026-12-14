import { parseSavedLocations, savedLocationId, savedLocationsReducer } from './savedLocations';
import type { SavedLocation } from './types';

const rostov: SavedLocation = {
  id: savedLocationId(47.22, 39.71, 'imperial'),
  name: 'Ростов-на-Дону, Россия',
  latitude: 47.22,
  longitude: 39.71,
  units: 'imperial',
  weather: { tempC: -1, code: 3, fetchedAt: 1000 },
  status: 'success',
};

const moscow: SavedLocation = {
  id: savedLocationId(55.75, 37.62, 'metric'),
  name: 'Москва, Россия',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  weather: { tempC: 5, code: 2, fetchedAt: 1000 },
  status: 'success',
};

describe('savedLocationsReducer: add and remove', () => {
  it('adds a location once', () => {
    const state = savedLocationsReducer([], { type: 'add', location: rostov });
    expect(state).toEqual([rostov]);
    expect(savedLocationsReducer(state, { type: 'add', location: rostov })).toBe(state);
  });

  it('removes only the given location', () => {
    expect(savedLocationsReducer([rostov, moscow], { type: 'remove', id: rostov.id })).toEqual([
      moscow,
    ]);
  });
});

describe('savedLocationsReducer: refresh lifecycle', () => {
  it('moves one item through loading → success and leaves others alone', () => {
    const loading = savedLocationsReducer([rostov, moscow], {
      type: 'refreshStart',
      id: rostov.id,
    });
    expect(loading[0].status).toBe('loading');
    expect(loading[1]).toBe(moscow);

    const weather = { tempC: 2, code: 1, fetchedAt: 2000 };
    const done = savedLocationsReducer(loading, { type: 'refreshSuccess', id: rostov.id, weather });
    expect(done[0]).toMatchObject({ status: 'success', weather });
    expect(done[1]).toBe(moscow);
  });

  it('keeps the cached weather and stores the message on error', () => {
    const state = savedLocationsReducer([rostov], {
      type: 'refreshError',
      id: rostov.id,
      error: 'Нет сети',
    });
    expect(state[0]).toMatchObject({ status: 'error', error: 'Нет сети', weather: rostov.weather });

    const retry = savedLocationsReducer(state, { type: 'refreshStart', id: rostov.id });
    expect(retry[0].error).toBeUndefined();
  });

  it('does not bring back a location removed while it was refreshing', () => {
    const removed = savedLocationsReducer([rostov, moscow], { type: 'remove', id: rostov.id });
    const late = savedLocationsReducer(removed, {
      type: 'refreshSuccess',
      id: rostov.id,
      weather: { tempC: 9, code: 0, fetchedAt: 3000 },
    });
    expect(late).toEqual([moscow]);
  });
});

describe('parseSavedLocations', () => {
  it('keeps valid items and resets interrupted requests', () => {
    const stored = [
      { ...rostov, status: 'loading' },
      { ...moscow, weather: undefined, status: 'loading' },
    ];
    expect(parseSavedLocations(stored)).toEqual([
      { ...rostov, status: 'success' },
      { ...moscow, weather: undefined, status: 'idle' },
    ]);
  });

  it('drops malformed data', () => {
    expect(parseSavedLocations('nope')).toEqual([]);
    expect(parseSavedLocations([{ id: 1 }, { ...rostov, units: 'kelvin' }, rostov])).toEqual([
      rostov,
    ]);
  });

  it('keeps the first item with a given id and drops later duplicates', () => {
    const duplicate = { ...rostov, name: 'Дубль', weather: { tempC: 9, code: 0, fetchedAt: 9 } };
    expect(parseSavedLocations([rostov, moscow, duplicate])).toEqual([rostov, moscow]);
  });

  it('accepts a valid item after a malformed one with the same id', () => {
    const malformed = { ...rostov, name: 'Битая запись', latitude: 'not a number' };
    expect(parseSavedLocations([malformed, rostov])).toEqual([rostov]);
  });
});
