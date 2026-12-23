import type { ForecastDay } from '../types/weather';

interface ForecastCardProps {
  day: ForecastDay;
}

/** "2026-12-25" → "Fri". The date is already the city's local date, so format it as UTC. */
function formatWeekday(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

function ForecastCard({ day }: ForecastCardProps) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-gray-50 px-2 py-3 text-center">
      <p className="text-sm font-medium text-gray-700">{formatWeekday(day.date)}</p>
      <img
        src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
        alt={day.description}
        className="h-12 w-12"
      />
      <p className="text-xs capitalize text-gray-500">{day.condition}</p>
      <p className="mt-1 text-lg font-semibold text-gray-900">{Math.round(day.avgTemp)}°</p>
      <p className="text-xs text-gray-500">
        H {Math.round(day.maxTemp)}° · L {Math.round(day.minTemp)}°
      </p>
    </div>
  );
}

export default ForecastCard;
