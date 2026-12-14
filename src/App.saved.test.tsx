import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { SAVED_LOCATIONS_KEY, savedLocationId } from './savedLocations';
import { forecastResponse, gate, mockOpenMeteo, openMeteo, search } from './test/openMeteo';
import type { SavedLocation } from './types';

const fetchMock = mockOpenMeteo();

const rostov: SavedLocation = {
  id: savedLocationId(47.22, 39.71, 'imperial'),
  name: 'Ростов-на-Дону, Россия',
  latitude: 47.22,
  longitude: 39.71,
  units: 'imperial',
  // 31°F
  weather: { tempC: -0.6, code: 3, fetchedAt: Date.UTC(2026, 11, 14, 9, 0) },
  status: 'success',
};

const moscow: SavedLocation = {
  id: savedLocationId(55.75, 37.62, 'metric'),
  name: 'Москва, Россия',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  weather: { tempC: 5, code: 3, fetchedAt: Date.UTC(2026, 11, 14, 9, 0) },
  status: 'success',
};

function storeLocations(locations: SavedLocation[]) {
  localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(locations));
}

function storedLocations(): unknown {
  return JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null');
}

function card(name: string) {
  const item = screen.getByRole('heading', { name, level: 3 }).closest('li');
  if (!item) {
    throw new Error(`No saved card for ${name}`);
  }
  return within(item);
}

function savedList() {
  return screen.getByRole('region', { name: 'Сохранённые города' });
}

describe('Saved locations: saving', () => {
  it('saves the found city and shows it again after a reload', async () => {
    const { unmount } = render(<App />);
    const user = await search('Ростов-на-Дону', '°F');
    await user.click(await screen.findByRole('button', { name: 'Сохранить город' }));

    expect(card('Ростов-на-Дону, Россия').getByText('31°F')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Город сохранён' })).toBeDisabled();
    expect(storedLocations()).toMatchObject([
      { name: 'Ростов-на-Дону, Россия', units: 'imperial', status: 'success' },
    ]);

    unmount();
    fetchMock.mockClear();
    render(<App />);
    expect(card('Ростов-на-Дону, Россия').getByText('31°F')).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows an empty list when nothing is saved', () => {
    render(<App />);
    expect(savedList()).toHaveTextContent('Здесь появятся города, которые вы сохраните.');
  });
});

describe('Saved locations: refresh', () => {
  it('refreshes one card with its saved coordinates and units', async () => {
    storeLocations([rostov, moscow]);
    fetchMock.mockResolvedValueOnce(forecastResponse(41));
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Обновить Ростов-на-Дону, Россия' }));

    expect(await card('Ростов-на-Дону, Россия').findByText('41°F')).toBeVisible();
    expect(card('Москва, Россия').getByText('5°C')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledOnce();
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.get('latitude')).toBe('47.22');
    expect(url.searchParams.get('longitude')).toBe('39.71');
    expect(url.searchParams.get('temperature_unit')).toBe('fahrenheit');
    // The cache stays in °C: 41°F = 5°C.
    expect(storedLocations()).toMatchObject([{ weather: { tempC: 5 } }, moscow]);
  });

  it('shows an error on the card and keeps the cached weather', async () => {
    storeLocations([moscow]);
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Обновить Москва, Россия' }));

    expect(await card('Москва, Россия').findByRole('alert')).toHaveTextContent(
      'Не удалось связаться с сервисом погоды.',
    );
    expect(card('Москва, Россия').getByText('5°C')).toBeVisible();
  });
});

describe('Saved locations: removing during a refresh', () => {
  it('does not bring back a city removed while it was refreshing', async () => {
    storeLocations([rostov]);
    const response = gate();
    fetchMock.mockImplementationOnce(async (input) => {
      await response.promise;
      return openMeteo(input);
    });
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Обновить Ростов-на-Дону, Россия' }));
    expect(card('Ростов-на-Дону, Россия').getByRole('status')).toHaveTextContent('Обновление…');
    const signal = fetchMock.mock.calls[0][1]?.signal;

    await user.click(screen.getByRole('button', { name: 'Удалить Ростов-на-Дону, Россия' }));
    expect(signal?.aborted).toBe(true);

    await act(async () => {
      response.open();
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });
    expect(savedList()).toHaveTextContent('Здесь появятся города, которые вы сохраните.');
    expect(storedLocations()).toEqual([]);
  });
});
