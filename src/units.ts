import type { Units } from './types';

export const unitsLabel: Record<Units, string> = {
  metric: '°C',
  imperial: '°F',
};

/** Converts a temperature in the given units to °C (for the cache). */
export function toCelsius(temperature: number, units: Units): number {
  return units === 'imperial' ? ((temperature - 32) * 5) / 9 : temperature;
}

/** Converts a cached °C temperature to the given units (for display). */
export function fromCelsius(tempC: number, units: Units): number {
  return units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
}

export function formatTemperature(temperature: number, units: Units): string {
  return `${Math.round(temperature)}${unitsLabel[units]}`;
}
