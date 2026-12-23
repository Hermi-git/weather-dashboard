import { LoaderCircle, MapPin, RotateCw } from 'lucide-react';
import { useEffect } from 'react';
import EmptyState from './components/EmptyState';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeatherDashboard } from './hooks/useWeatherDashboard';

function App() {
  const { cities, addCity, addCurrentLocation, removeCity, refreshCity, refreshAll } = useWeatherDashboard();
  const geo = useGeolocation();
  const isLoading = cities.some((city) => city.status === 'loading');
  const hasLocationCard = cities.some((city) => city.isCurrentLocation);

  // When the browser gives us a position, show its weather as the first card
  useEffect(() => {
    if (geo.coords) addCurrentLocation(geo.coords);
  }, [geo.coords, addCurrentLocation]);

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-sky-50 to-gray-50">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Weather Dashboard</h1>
              <p className="mt-1 text-gray-600">Real-time weather and 3-day forecasts for your cities.</p>
            </div>
            {cities.length > 0 && (
              <button
                type="button"
                onClick={refreshAll}
                disabled={isLoading}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span className="hidden sm:inline">Refresh</span>
                <span className="sr-only sm:hidden">Refresh all cities</span>
              </button>
            )}
          </div>
          <SearchBar onSearch={addCity} />

          {geo.isSupported && (
            <div className="-mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {!hasLocationCard && (
                <button
                  type="button"
                  onClick={geo.requestLocation}
                  disabled={geo.status === 'loading'}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-sky-700 transition-colors hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-wait disabled:opacity-60"
                >
                  {geo.status === 'loading' ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  )}
                  {geo.status === 'loading' ? 'Finding your location...' : 'Use my current location'}
                </button>
              )}
              {geo.error && !hasLocationCard && <p className="text-gray-600">{geo.error}</p>}
            </div>
          )}
        </header>

        <main aria-live="polite">
          {cities.length === 0 ? (
            <EmptyState />
          ) : (
            // Cards grow to fill each row, so every row is as wide as the search bar
            // (1 card = full width, 2 = halves, up to 3 per row on large screens)
            <div className="flex flex-wrap gap-5">
              {cities.map((city) => (
                <div key={city.id} className="min-w-0 flex-[1_1_20rem]">
                  <WeatherCard city={city} onRemove={removeCity} onRetry={refreshCity} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <footer className="py-6 text-center text-sm text-gray-600">
        Weather data from{' '}
        <a
          href="https://openweathermap.org/"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-sky-700 underline-offset-2 hover:underline"
        >
          OpenWeatherMap
        </a>
      </footer>
    </div>
  );
}

export default App;
