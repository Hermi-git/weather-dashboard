import { useCallback, useState } from 'react';
import { fetchForecastByCity, fetchWeatherByCity } from '../services/weatherService';
import type { ForecastDay, WeatherData } from '../types/weather';
import { getDailyForecast } from '../utils/forecastHelper';

export type CityStatus = 'loading' | 'success' | 'error';

/** Weather state for one city on the dashboard. Each city loads and fails independently. */
export interface CityWeather {
  id: string;
  query: string; // The name the user searched for
  status: CityStatus;
  weather: WeatherData | null;
  forecast: ForecastDay[];
  error: string | null;
}

/** Fetches current weather and forecast for one city in parallel (plain async, no React). */
async function loadCityWeather(city: string) {
  const [weather, forecast] = await Promise.all([fetchWeatherByCity(city), fetchForecastByCity(city)]);
  return { weather, forecast: getDailyForecast(forecast) };
}

const normalize = (name: string) => name.trim().toLowerCase();

/** Manages the list of cities shown on the dashboard. */
export function useWeatherDashboard() {
  const [cities, setCities] = useState<CityWeather[]>([]);

  /** Fetches data for one entry and stores the result (or error) on that entry only. */
  const loadCity = useCallback(async (id: string, query: string) => {
    try {
      const data = await loadCityWeather(query);

      setCities((prev) => {
        // Different spellings can resolve to the same place ("london" vs "London, GB")
        const duplicate = prev.some((city) => city.id !== id && city.weather?.id === data.weather.id);

        return prev.map((city) => {
          if (city.id !== id) return city;
          if (duplicate) {
            return { ...city, status: 'error', error: `${data.weather.name} is already on your dashboard.` };
          }
          return { ...city, ...data, status: 'success', error: null };
        });
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      setCities((prev) =>
        prev.map((city) => (city.id === id ? { ...city, status: 'error', error: message } : city)),
      );
    }
  }, []);

  /**
   * Adds a city and starts loading it.
   * Returns an error message when the name is empty or already on the dashboard, otherwise null.
   */
  const addCity = useCallback(
    (name: string): string | null => {
      const query = name.trim();
      if (!query) return 'Please enter a city name.';

      const isDuplicate = cities.some(
        (city) =>
          city.status !== 'error' &&
          (normalize(city.query) === normalize(query) || normalize(city.weather?.name ?? '') === normalize(query)),
      );
      if (isDuplicate) return `"${query}" is already on your dashboard.`;

      const id = crypto.randomUUID();
      setCities((prev) => [
        // Replace a failed attempt for the same name instead of showing two cards
        ...prev.filter((city) => !(city.status === 'error' && normalize(city.query) === normalize(query))),
        { id, query, status: 'loading', weather: null, forecast: [], error: null },
      ]);
      void loadCity(id, query);
      return null;
    },
    [cities, loadCity],
  );

  const removeCity = useCallback((id: string) => {
    setCities((prev) => prev.filter((city) => city.id !== id));
  }, []);

  /** Reloads one city, keeping its last data visible while it loads. */
  const refreshCity = useCallback(
    (id: string) => {
      const city = cities.find((item) => item.id === id);
      if (!city) return;

      setCities((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'loading', error: null } : item)));
      void loadCity(id, city.query);
    },
    [cities, loadCity],
  );

  const refreshAll = useCallback(() => {
    cities.forEach((city) => refreshCity(city.id));
  }, [cities, refreshCity]);

  return { cities, addCity, removeCity, refreshCity, refreshAll };
}
