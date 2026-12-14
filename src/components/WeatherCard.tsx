import type { CurrentWeather } from '../api';
import { formatTemperature } from '../units';

interface WeatherCardProps {
  weather: CurrentWeather;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ weather, isSaved, onSave }: WeatherCardProps) {
  return (
    <>
      <h2>{weather.name}</h2>
      <p className="temperature">{formatTemperature(weather.temperature, weather.units)}</p>
      <button type="button" disabled={isSaved} onClick={onSave}>
        {isSaved ? 'Город сохранён' : 'Сохранить город'}
      </button>
    </>
  );
}
