import type { Units, Weather } from "../types";

export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: { name: string; latitude: number; longitude: number; country?: string }[];
}

interface ForecastResponse {
  current: {
    time: string;
    temperature_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return await res.json();
}

export async function searchCity(name: string, signal?: AbortSignal): Promise<City> {
  const params = new URLSearchParams({ name, count: "1", language: "en" });
  const data = await getJson<GeocodingResponse>(`${GEO_URL}?${params}`, signal);
  const first = data.results?.[0];
  if (!first) throw new Error(`City "${name}" not found`);
  return {
    name: first.country ? `${first.name}, ${first.country}` : first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,wind_speed_10m,weather_code",
  });
  if (units === "imperial") {
    params.set("temperature_unit", "fahrenheit");
    params.set("wind_speed_unit", "mph");
  }
  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);
  return {
    temperature: data.current.temperature_2m,
    windSpeed: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    time: data.current.time,
  };
}
