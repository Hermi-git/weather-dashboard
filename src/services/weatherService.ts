import type { ForecastData, WeatherData } from '../types/weather';

/**
 * Calls our Express proxy (via the Vite /api proxy) and returns the parsed JSON.
 * Throws an Error with a readable message when the request fails.
 */
async function request<T>(path: string, params: Record<string, string>): Promise<T> {
  const query = new URLSearchParams(params);

  let response: Response;
  try {
    response = await fetch(`/api/${path}?${query}`);
  } catch {
    throw new Error('Network error. Please check your connection and try again.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message ?? `Request failed with status ${response.status}.`);
  }

  return data as T;
}

function coords(lat: number, lon: number) {
  return { lat: String(lat), lon: String(lon) };
}

export function fetchWeatherByCity(city: string): Promise<WeatherData> {
  return request<WeatherData>('weather', { city });
}

export function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherData> {
  return request<WeatherData>('weather', coords(lat, lon));
}

export function fetchForecastByCity(city: string): Promise<ForecastData> {
  return request<ForecastData>('forecast', { city });
}

export function fetchForecastByCoords(lat: number, lon: number): Promise<ForecastData> {
  return request<ForecastData>('forecast', coords(lat, lon));
}
