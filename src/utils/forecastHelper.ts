import type { ForecastData, ForecastDay, ForecastEntry } from '../types/weather';

const FORECAST_DAYS = 3;

/**
 * Converts a UTC Unix timestamp (seconds) into the city's local date and hour.
 * Shifting by the city's offset and then reading UTC fields avoids the browser's timezone.
 */
function toCityTime(unixSeconds: number, timezoneOffset: number) {
  const shifted = new Date((unixSeconds + timezoneOffset) * 1000);
  return {
    date: shifted.toISOString().slice(0, 10), // YYYY-MM-DD
    hour: shifted.getUTCHours(),
  };
}

/** Builds one daily summary from all forecast entries that fall on the same local date. */
function summarizeDay(date: string, entries: ForecastEntry[], timezoneOffset: number): ForecastDay {
  const temps = entries.map((entry) => entry.main.temp);
  const avgTemp = temps.reduce((sum, temp) => sum + temp, 0) / temps.length;
  const maxTemp = Math.max(...entries.map((entry) => entry.main.temp_max));
  const minTemp = Math.min(...entries.map((entry) => entry.main.temp_min));

  // Most common condition (on a tie, the one that appears first wins)
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const main = entry.weather[0].main;
    counts.set(main, (counts.get(main) ?? 0) + 1);
  }
  let condition = entries[0].weather[0].main;
  for (const [main, count] of counts) {
    if (count > (counts.get(condition) ?? 0)) condition = main;
  }

  // Representative entry: the one with that condition closest to midday,
  // so the icon is a daytime icon whenever one is available.
  const representative = entries
    .filter((entry) => entry.weather[0].main === condition)
    .reduce((best, entry) => {
      const distance = Math.abs(toCityTime(entry.dt, timezoneOffset).hour - 12);
      const bestDistance = Math.abs(toCityTime(best.dt, timezoneOffset).hour - 12);
      return distance < bestDistance ? entry : best;
    });

  return {
    date,
    avgTemp,
    maxTemp,
    minTemp,
    condition,
    description: representative.weather[0].description,
    icon: representative.weather[0].icon,
  };
}

/**
 * Turns the raw 5-day / 3-hour forecast into daily summaries for the next three days.
 *
 * - Entries are grouped by the city's local calendar date (using `city.timezone`).
 * - Today (in the city's time) is skipped because the current weather already covers it.
 * - Days with fewer than 8 entries are still summarized from the entries they have.
 * - If the response has fewer than three future dates, only the available ones are returned.
 */
export function getDailyForecast(forecast: ForecastData, now: Date = new Date()): ForecastDay[] {
  const timezoneOffset = forecast.city.timezone;
  const today = toCityTime(Math.floor(now.getTime() / 1000), timezoneOffset).date;

  const entriesByDate = new Map<string, ForecastEntry[]>();
  for (const entry of forecast.list) {
    const { date } = toCityTime(entry.dt, timezoneOffset);
    if (date <= today) continue;

    const dayEntries = entriesByDate.get(date) ?? [];
    dayEntries.push(entry);
    entriesByDate.set(date, dayEntries);
  }

  return [...entriesByDate.keys()]
    .sort()
    .slice(0, FORECAST_DAYS)
    .map((date) => summarizeDay(date, entriesByDate.get(date)!, timezoneOffset));
}
