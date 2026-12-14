import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  it('renders the heading and an empty result area', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Результат' })).toHaveTextContent(
      'Введите город, чтобы узнать погоду.',
    );
  });

  it('shows the submitted city and units and keeps them while the form is edited', async () => {
    const user = userEvent.setup();
    render(<App />);
    const city = screen.getByLabelText('Город');
    const units = screen.getByLabelText('Единицы');
    const result = screen.getByRole('region', { name: 'Результат' });

    await user.type(city, 'Ростов-на-Дону');
    await user.selectOptions(units, '°F');
    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(result).toHaveTextContent('Город: Ростов-на-Дону, единицы: °F');

    await user.clear(city);
    await user.type(city, 'Москва');
    await user.selectOptions(units, '°C');
    expect(result).toHaveTextContent('Город: Ростов-на-Дону, единицы: °F');
  });
});
