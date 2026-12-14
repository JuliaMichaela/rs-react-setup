import type { Units } from './types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export interface CurrentWeather {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  temperature: number;
  code: number;
  fetchedAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new Error('Не удалось связаться с сервисом погоды. Проверьте подключение к интернету.', {
      cause: error,
    });
  }
  if (!response.ok) {
    throw new Error(`Сервис погоды ответил ошибкой (${response.status}). Попробуйте позже.`);
  }
  try {
    return await response.json();
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new Error('Сервис погоды вернул некорректный ответ. Попробуйте позже.', { cause: error });
  }
}

async function findPlace(city: string, signal: AbortSignal) {
  const params = new URLSearchParams({ name: city, count: '1', language: 'ru', format: 'json' });
  const data = await getJson(`${GEOCODING_URL}?${params}`, signal);
  const first = isRecord(data) && Array.isArray(data.results) ? data.results[0] : undefined;
  if (
    !isRecord(first) ||
    typeof first.name !== 'string' ||
    typeof first.latitude !== 'number' ||
    typeof first.longitude !== 'number'
  ) {
    throw new Error(`Город «${city}» не найден. Проверьте название.`);
  }
  const country = typeof first.country === 'string' ? `, ${first.country}` : '';
  return { name: `${first.name}${country}`, latitude: first.latitude, longitude: first.longitude };
}

/** Current weather at known coordinates; `temperature` is in the requested units. */
export async function fetchWeatherAt(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<{ temperature: number; code: number }> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });
  const data = await getJson(`${FORECAST_URL}?${params}`, signal);
  const current = isRecord(data) ? data.current : undefined;
  if (
    !isRecord(current) ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new Error('Сервис погоды вернул неполные данные. Попробуйте позже.');
  }
  return { temperature: current.temperature_2m, code: current.weather_code };
}

export async function fetchCurrentWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const place = await findPlace(city, signal);
  const weather = await fetchWeatherAt(place.latitude, place.longitude, units, signal);
  return { ...place, units, ...weather, fetchedAt: Date.now() };
}
