import { act, render, screen } from '@testing-library/react';
import { App } from './App';
import {
  fakeOpenMeteo,
  gate,
  jsonResponse,
  mockOpenMeteo,
  openMeteo,
  search,
} from './test/openMeteo';

const fetchMock = mockOpenMeteo();

function resultArea() {
  return screen.getByRole('region', { name: 'Результат' });
}

describe('App search', () => {
  it('renders the heading and an empty result area without requests', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(resultArea()).toHaveTextContent('Введите город, чтобы узнать погоду.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('finds the city, then shows its weather in the selected units', async () => {
    render(<App />);
    await search('Ростов-на-Дону', '°F');

    expect(await screen.findByRole('heading', { name: 'Ростов-на-Дону, Россия' })).toBeVisible();
    expect(resultArea()).toHaveTextContent('31°F');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const forecastUrl = new URL(String(fetchMock.mock.calls[1][0]));
    expect(forecastUrl.searchParams.get('latitude')).toBe('47.22');
    expect(forecastUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('shows a loading indicator until the weather arrives', async () => {
    const response = gate();
    fetchMock.mockImplementationOnce(async (input) => {
      await response.promise;
      return openMeteo(input);
    });
    render(<App />);
    await search('Ростов-на-Дону');

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка…');
    act(() => response.open());
    expect(await screen.findByText('-1°C')).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('App search errors', () => {
  it('shows a clear message when the city is not found', async () => {
    render(<App />);
    await search('Атлантида');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Город «Атлантида» не найден. Проверьте название.',
    );
  });

  it('shows a clear message on a network error', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    render(<App />);
    await search('Ростов-на-Дону');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось связаться с сервисом погоды. Проверьте подключение к интернету.',
    );
  });

  it('shows a clear message when the service responds with an error', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    render(<App />);
    await search('Ростов-на-Дону');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Сервис погоды ответил ошибкой (500). Попробуйте позже.',
    );
  });

  it('shows a clear message when the forecast data is incomplete', async () => {
    fetchMock
      .mockImplementationOnce(fakeOpenMeteo)
      .mockResolvedValueOnce(jsonResponse({ current: {} }));
    render(<App />);
    await search('Ростов-на-Дону');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Сервис погоды вернул неполные данные. Попробуйте позже.',
    );
  });
});

describe('App search requests', () => {
  it('does not request or change the result while the form is edited', async () => {
    render(<App />);
    const user = await search('Ростов-на-Дону', '°F');
    expect(await screen.findByText('31°F')).toBeVisible();

    await user.clear(screen.getByLabelText('Город'));
    await user.type(screen.getByLabelText('Город'), 'Москва');
    await user.selectOptions(screen.getByLabelText('Единицы'), '°C');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(resultArea()).toHaveTextContent('Ростов-на-Дону, Россия');
    expect(resultArea()).toHaveTextContent('31°F');
  });

  it('ignores a stale response that arrives after a newer search', async () => {
    const firstResponse = gate();
    fetchMock.mockImplementation(async (input) => {
      if (String(input).includes('latitude=47.22')) {
        await firstResponse.promise;
      }
      return openMeteo(input);
    });
    render(<App />);

    await search('Ростов-на-Дону');
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const firstSignal = fetchMock.mock.calls[1][1]?.signal;

    await search('Москва');
    expect(await screen.findByRole('heading', { name: 'Москва, Россия' })).toBeVisible();
    expect(firstSignal?.aborted).toBe(true);

    await act(async () => {
      firstResponse.open();
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });
    expect(resultArea()).toHaveTextContent('Москва, Россия');
    expect(resultArea()).toHaveTextContent('5°C');
    expect(resultArea()).not.toHaveTextContent('Ростов-на-Дону');
  });
});
