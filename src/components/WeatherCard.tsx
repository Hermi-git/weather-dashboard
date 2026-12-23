import { Droplets, MapPin, Thermometer, Wind, X } from 'lucide-react';
import type { CityWeather } from '../hooks/useWeatherDashboard';
import ErrorMessage from './ErrorMessage';
import ForecastCard from './ForecastCard';
import LoadingSpinner from './LoadingSpinner';

interface WeatherCardProps {
  city: CityWeather;
  onRemove: (id: string) => void;
  onRetry?: (id: string) => void;
}

function WeatherCard({ city, onRemove, onRetry }: WeatherCardProps) {
  const { weather, forecast } = city;
  const title = weather ? `${weather.name}, ${weather.sys.country}` : city.query;
  const isLoading = city.status === 'loading';

  const stats = weather
    ? [
        { label: 'Feels like', value: `${Math.round(weather.main.feels_like)}°C`, Icon: Thermometer, color: 'text-orange-500' },
        { label: 'Humidity', value: `${weather.main.humidity}%`, Icon: Droplets, color: 'text-sky-500' },
        { label: 'Wind', value: `${weather.wind.speed.toFixed(1)} m/s`, Icon: Wind, color: 'text-teal-600' },
      ]
    : [];

  return (
    <article
      aria-busy={isLoading}
      className={`@container relative flex h-full min-w-0 flex-col rounded-2xl border bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md ${
        city.isCurrentLocation ? 'border-sky-300 ring-1 ring-sky-200' : 'border-gray-200'
      }`}
    >
      <button
        type="button"
        onClick={() => onRemove(city.id)}
        aria-label={`Remove ${title}`}
        title="Remove city"
        className="absolute right-3 top-3 rounded-full p-1.5 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      {city.isCurrentLocation && (
        <p className="mb-1 inline-flex w-fit items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          Current location
        </p>
      )}

      <h2 className="truncate pr-8 text-lg font-semibold text-gray-900" title={title}>
        {title}
      </h2>

      {city.status === 'error' && (
        <ErrorMessage message={city.error ?? 'Something went wrong.'} onRetry={onRetry && (() => onRetry(city.id))} />
      )}

      {isLoading && !weather && <LoadingSpinner />}

      {city.status !== 'error' && weather && (
        // When the card is wide (e.g. it's the only card), show current weather and forecast side by side
        <div
          className={`mt-3 grid gap-5 transition-opacity @2xl:grid-cols-2 @2xl:items-center @2xl:gap-8 ${isLoading ? 'opacity-60' : ''}`}
        >
          <div>
            <div className="flex items-center gap-4">
              {/* Light sky background keeps white cloud icons visible */}
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt=""
                className="h-20 w-20 shrink-0 rounded-2xl bg-sky-100"
              />
              <div className="min-w-0">
                <p className="text-5xl font-light tracking-tight text-gray-900">{Math.round(weather.main.temp)}°C</p>
                <p className="capitalize text-gray-600">{weather.weather[0].description}</p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
              {stats.map(({ label, value, Icon, color }) => (
                <div key={label} className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 px-1 py-2.5">
                  <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
                  <dt className="text-xs text-gray-600">{label}</dt>
                  <dd className="font-semibold text-gray-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {forecast.length > 0 && (
            <section aria-label={`${forecast.length}-day forecast for ${title}`}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                {forecast.length}-day forecast
              </h3>
              <ul className="grid grid-cols-3 gap-2">
                {forecast.map((day) => (
                  <li key={day.date}>
                    <ForecastCard day={day} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </article>
  );
}

export default WeatherCard;
