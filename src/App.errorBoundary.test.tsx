import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { SAVED_LOCATIONS_KEY, savedLocationId } from './savedLocations';
import { mockOpenMeteo, search } from './test/openMeteo';
import type { SavedLocation } from './types';

mockOpenMeteo();

const moscow: SavedLocation = {
  id: savedLocationId(55.75, 37.62, 'metric'),
  name: 'Москва, Россия',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  weather: { tempC: 5, code: 3, fetchedAt: Date.UTC(2026, 11, 14, 9, 0) },
  status: 'success',
};

describe('Error Boundary', () => {
  it('shows a fallback on a render error, logs it, and recovers', async () => {
    // React and the boundary both report the caught error; keep the test output clean.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([moscow]));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Проверить ошибку' }));

    const fallback = screen.getByRole('alert');
    expect(fallback).toHaveTextContent('Что-то пошло не так');
    expect(fallback).not.toHaveTextContent('не потеряны');
    expect(screen.queryByLabelText('Город')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.objectContaining({ message: 'Тестовая ошибка рендера' }),
      expect.any(String),
    );

    await user.click(screen.getByRole('button', { name: 'Восстановить' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Город')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Проверить ошибку' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Москва, Россия' })).toBeInTheDocument();
    consoleError.mockRestore();
  });
});

describe('Error Boundary with blocked localStorage', () => {
  it('keeps a city saved while localStorage is blocked after recovery, and warns about it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    render(<App />);

    const user = await search('Москва');
    await user.click(await screen.findByRole('button', { name: 'Сохранить город' }));
    const warning =
      'Не удалось сохранить последние изменения. После перезагрузки они могут потеряться.';
    expect(screen.getByRole('alert')).toHaveTextContent(warning);
    expect(screen.getByRole('heading', { name: 'Москва, Россия', level: 3 })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Проверить ошибку' }));
    expect(screen.getByRole('heading', { name: 'Что-то пошло не так' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Восстановить' }));
    expect(screen.getByRole('heading', { name: 'Москва, Россия', level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(warning);
    expect(localStorage.getItem(SAVED_LOCATIONS_KEY)).toBeNull();

    setItem.mockRestore();
    vi.restoreAllMocks();
  });
});
