import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('uses °C by default', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    expect(screen.getByLabelText('Единицы')).toHaveValue('metric');
  });

  it('calls onSearch once with the city and units only after submit', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText('Город'), ' Ростов-на-Дону ');
    await user.selectOptions(screen.getByLabelText('Единицы'), '°F');
    expect(onSearch).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('Ростов-на-Дону', 'imperial');
  });

  it('does not call onSearch for a whitespace-only city', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText('Город'), '   ');
    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(onSearch).not.toHaveBeenCalled();
  });
});
