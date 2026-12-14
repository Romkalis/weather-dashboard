export type Units = "metric" | "imperial";
export type Status = "idle" | "loading" | "success" | "error";

export interface Weather {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
  time: string;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
