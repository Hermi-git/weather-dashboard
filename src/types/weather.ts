// Types for the OpenWeatherMap responses returned by our /api proxy (metric units).

export interface Coordinates {
  lat: number;
  lon: number;
}

/** A weather condition, e.g. { main: "Clouds", description: "overcast clouds", icon: "04n" }. */
export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

/** Temperature (°C), pressure and humidity readings. */
export interface MainMeasurements {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
}

export interface Wind {
  speed: number; // m/s
  deg: number;
  gust?: number;
}

/** Current weather response from GET /api/weather. */
export interface WeatherData {
  coord: Coordinates;
  weather: WeatherCondition[];
  main: MainMeasurements;
  wind: Wind;
  visibility: number;
  dt: number; // Unix timestamp (seconds, UTC)
  timezone: number; // Shift from UTC in seconds
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  id: number;
  name: string;
}

/** One 3-hour entry in the forecast list. */
export interface ForecastEntry {
  dt: number; // Unix timestamp (seconds, UTC)
  main: MainMeasurements;
  weather: WeatherCondition[];
  wind: Wind;
  pop: number; // Probability of precipitation, 0–1
  dt_txt: string;
}

export interface CityInfo {
  id: number;
  name: string;
  coord: Coordinates;
  country: string;
  timezone: number; // Shift from UTC in seconds
  sunrise: number;
  sunset: number;
}

/** Raw 5-day / 3-hour forecast response from GET /api/forecast. */
export interface ForecastData {
  cnt: number;
  list: ForecastEntry[];
  city: CityInfo;
}

/** A processed daily forecast summary shown in the 3-day forecast. */
export interface ForecastDay {
  date: string; // City-local date, YYYY-MM-DD
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
  condition: string; // Most common condition, e.g. "Rain"
  description: string;
  icon: string;
}
