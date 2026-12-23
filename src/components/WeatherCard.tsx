import { Droplets, Thermometer, Wind, X } from 'lucide-react';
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

  return (
    <article className="relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <button
        type="button"
        onClick={() => onRemove(city.id)}
        aria-label={`Remove ${title}`}
        className="absolute right-3 top-3 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <h2 className="pr-8 text-lg font-semibold text-gray-900">{title}</h2>

      {city.status === 'error' && (
        <ErrorMessage message={city.error ?? 'Something went wrong.'} onRetry={onRetry && (() => onRetry(city.id))} />
      )}

      {city.status === 'loading' && !weather && <LoadingSpinner />}

      {city.status !== 'error' && weather && (
        <div className={city.status === 'loading' ? 'opacity-60' : undefined}>
          <div className="mt-2 flex items-center gap-2">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
              className="-ml-2 h-20 w-20"
            />
            <div>
              <p className="text-5xl font-light text-gray-900">{Math.round(weather.main.temp)}°C</p>
              <p className="capitalize text-gray-500">{weather.weather[0].description}</p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-2">
              <Thermometer className="h-4 w-4 text-orange-500" aria-hidden="true" />
              <dt className="text-xs text-gray-500">Feels like</dt>
              <dd className="font-medium text-gray-800">{Math.round(weather.main.feels_like)}°C</dd>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-2">
              <Droplets className="h-4 w-4 text-sky-500" aria-hidden="true" />
              <dt className="text-xs text-gray-500">Humidity</dt>
              <dd className="font-medium text-gray-800">{weather.main.humidity}%</dd>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-2">
              <Wind className="h-4 w-4 text-teal-500" aria-hidden="true" />
              <dt className="text-xs text-gray-500">Wind</dt>
              <dd className="font-medium text-gray-800">{weather.wind.speed.toFixed(1)} m/s</dd>
            </div>
          </dl>

          {forecast.length > 0 && (
            <section className="mt-4">
              <h3 className="mb-2 text-sm font-medium text-gray-600">{forecast.length}-day forecast</h3>
              <div className="grid grid-cols-3 gap-2">
                {forecast.map((day) => (
                  <ForecastCard key={day.date} day={day} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </article>
  );
}

export default WeatherCard;
