import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Units } from '../types';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target;
    if (isUnits(value)) {
      setUnits(value);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = city.trim();
    if (trimmed) {
      onSearch(trimmed, units);
    }
  }

  return (
    <form className="search" onSubmit={handleSubmit}>
      <label>
        Город
        <input type="text" value={city} onChange={(event) => setCity(event.target.value)} />
      </label>
      <label>
        Единицы
        <select value={units} onChange={handleUnitsChange}>
          <option value="metric">°C</option>
          <option value="imperial">°F</option>
        </select>
      </label>
      <button type="submit">Найти</button>
    </form>
  );
}
