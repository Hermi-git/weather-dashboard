import type { ForecastDay } from '../types/weather';

interface ForecastCardProps {
  day: ForecastDay;
}

/** "2026-12-25" → "Fri". The date is already the city's local date, so format it as UTC. */
function formatWeekday(date: string, weekday: 'short' | 'long') {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday, timeZone: 'UTC' });
}

function ForecastCard({ day }: ForecastCardProps) {
  return (
    <div className="flex h-full flex-col items-center rounded-xl bg-gray-50 px-1 py-3 text-center transition-colors hover:bg-sky-50">
      <p className="text-sm font-semibold text-gray-800">
        <abbr title={formatWeekday(day.date, 'long')} className="no-underline">
          {formatWeekday(day.date, 'short')}
        </abbr>
      </p>
      <img
        src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
        alt=""
        className="my-1 h-11 w-11 rounded-full bg-sky-100"
      />
      <p className="text-xs capitalize text-gray-600" title={day.description}>
        {day.condition}
      </p>
      <p className="mt-1 text-lg font-semibold text-gray-900">{Math.round(day.avgTemp)}°</p>
      <p className="text-xs text-gray-600">
        <span className="sr-only">High </span>
        <span aria-hidden="true">H </span>
        {Math.round(day.maxTemp)}°<span aria-hidden="true"> · L </span>
        <span className="sr-only">, low </span>
        {Math.round(day.minTemp)}°
      </p>
    </div>
  );
}

export default ForecastCard;
