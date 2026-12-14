export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  // Per-location, chosen at search time
  units: Units;
  // Cached result
  weather?: { tempC: number; code: number; fetchedAt: number };
  // Per-item fetch lifecycle
  status: Status;
  error?: string;
}
