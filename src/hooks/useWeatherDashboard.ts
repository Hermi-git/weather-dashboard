import { useCallback, useState } from 'react';
import {
  fetchForecastByCity,
  fetchForecastByCoords,
  fetchWeatherByCity,
  fetchWeatherByCoords,
} from '../services/weatherService';
import type { Coordinates, ForecastDay, WeatherData } from '../types/weather';
import { getDailyForecast } from '../utils/forecastHelper';

export type CityStatus = 'loading' | 'success' | 'error';

/** A city searched by name, or the user's current location by coordinates. */
type Location = { city: string } | { coords: Coordinates };

/** Weather state for one city on the dashboard. Each city loads and fails independently. */
export interface CityWeather {
  id: string;
  query: string; // The name the user searched for ("Your location" for the current location)
  location: Location;
  isCurrentLocation: boolean;
  status: CityStatus;
  weather: WeatherData | null;
  forecast: ForecastDay[];
  error: string | null;
}

/** Fetches current weather and forecast for one location in parallel (plain async, no React). */
async function loadLocationWeather(location: Location) {
  const [weather, forecast] =
    'city' in location
      ? await Promise.all([fetchWeatherByCity(location.city), fetchForecastByCity(location.city)])
      : await Promise.all([
          fetchWeatherByCoords(location.coords.lat, location.coords.lon),
          fetchForecastByCoords(location.coords.lat, location.coords.lon),
        ]);
  return { weather, forecast: getDailyForecast(forecast) };
}

const normalize = (name: string) => name.trim().toLowerCase();

/** Manages the list of cities shown on the dashboard. */
export function useWeatherDashboard() {
  const [cities, setCities] = useState<CityWeather[]>([]);

  /** Fetches data for one entry and stores the result (or error) on that entry only. */
  const loadCity = useCallback(async (id: string, location: Location) => {
    try {
      const data = await loadLocationWeather(location);

      setCities((prev) => {
        const entry = prev.find((city) => city.id === id);
        // Different spellings can resolve to the same place ("london" vs "London, GB").
        // The current-location card is allowed to match a searched city.
        const duplicate =
          !entry?.isCurrentLocation &&
          prev.some((city) => city.id !== id && !city.isCurrentLocation && city.weather?.id === data.weather.id);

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
          !city.isCurrentLocation &&
          city.status !== 'error' &&
          (normalize(city.query) === normalize(query) || normalize(city.weather?.name ?? '') === normalize(query)),
      );
      if (isDuplicate) return `"${query}" is already on your dashboard.`;

      const id = crypto.randomUUID();
      const location: Location = { city: query };
      setCities((prev) => [
        // Replace a failed attempt for the same name instead of showing two cards
        ...prev.filter((city) => !(city.status === 'error' && normalize(city.query) === normalize(query))),
        { id, query, location, isCurrentLocation: false, status: 'loading', weather: null, forecast: [], error: null },
      ]);
      void loadCity(id, location);
      return null;
    },
    [cities, loadCity],
  );

  /** Adds (or replaces) the current-location card, always shown first. */
  const addCurrentLocation = useCallback(
    (coords: Coordinates) => {
      const id = crypto.randomUUID();
      const location: Location = { coords };
      setCities((prev) => [
        {
          id,
          query: 'Your location',
          location,
          isCurrentLocation: true,
          status: 'loading',
          weather: null,
          forecast: [],
          error: null,
        },
        ...prev.filter((city) => !city.isCurrentLocation),
      ]);
      void loadCity(id, location);
    },
    [loadCity],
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
      void loadCity(id, city.location);
    },
    [cities, loadCity],
  );

  const refreshAll = useCallback(() => {
    cities.forEach((city) => refreshCity(city.id));
  }, [cities, refreshCity]);

  return { cities, addCity, addCurrentLocation, removeCity, refreshCity, refreshAll };
}
