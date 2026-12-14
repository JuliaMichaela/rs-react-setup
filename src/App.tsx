import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';

interface SearchQuery {
  city: string;
  units: Units;
}

const unitsLabel: Record<Units, string> = {
  metric: '°C',
  imperial: '°F',
};

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={(city, units) => setQuery({ city, units })} />
      <section aria-label="Результат">
        {query ? (
          <p>
            Город: {query.city}, единицы: {unitsLabel[query.units]}
          </p>
        ) : (
          <p>Введите город, чтобы узнать погоду.</p>
        )}
      </section>
    </main>
  );
}
