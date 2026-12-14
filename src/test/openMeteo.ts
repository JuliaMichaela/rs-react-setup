import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

interface Place {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

const places: Record<string, Place> = {
  'Ростов-на-Дону': {
    name: 'Ростов-на-Дону',
    country: 'Россия',
    latitude: 47.22,
    longitude: 39.71,
  },
  Москва: { name: 'Москва', country: 'Россия', latitude: 55.75, longitude: 37.62 },
};

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function forecastResponse(temperature: number) {
  return jsonResponse({ current: { temperature_2m: temperature, weather_code: 3 } });
}

// Fake Open-Meteo: geocoding by name, forecast by coordinates and units.
export function openMeteo(input: string | URL | Request) {
  const url = new URL(String(input));
  if (url.hostname.startsWith('geocoding')) {
    const place = places[url.searchParams.get('name') ?? ''];
    return jsonResponse(place ? { results: [place] } : {});
  }
  const fahrenheit = url.searchParams.get('temperature_unit') === 'fahrenheit';
  const moscow = url.searchParams.get('latitude') === '55.75';
  return forecastResponse(moscow ? 5 : fahrenheit ? 31 : -0.6);
}

export function fakeOpenMeteo(input: string | URL | Request) {
  return Promise.resolve(openMeteo(input));
}

// A promise the test resolves by hand, to control when a response arrives.
export function gate() {
  let release: (() => void) | undefined;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, open: () => release?.() };
}

/** Replaces global fetch with a mock that answers like Open-Meteo, for each test. */
export function mockOpenMeteo() {
  const fetchMock = vi.fn<typeof fetch>();
  beforeEach(() => {
    localStorage.clear();
    fetchMock.mockReset();
    fetchMock.mockImplementation(fakeOpenMeteo);
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  return fetchMock;
}

export async function search(city: string, units: '°C' | '°F' = '°C') {
  const user = userEvent.setup();
  const cityInput = screen.getByLabelText('Город');
  await user.clear(cityInput);
  await user.type(cityInput, city);
  await user.selectOptions(screen.getByLabelText('Единицы'), units);
  await user.click(screen.getByRole('button', { name: 'Найти' }));
  return user;
}
