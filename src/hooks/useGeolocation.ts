import { useCallback, useEffect, useRef, useState } from 'react';
import type { Coordinates } from '../types/weather';

export type GeolocationStatus = 'idle' | 'loading' | 'success' | 'error';

/** Two decimals (~1 km) is plenty for weather and avoids keeping precise coordinates around. */
const roundCoord = (value: number) => Math.round(value * 100) / 100;

function getErrorMessage(error: GeolocationPositionError) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'Location access was denied. You can still search for cities.';
    case error.POSITION_UNAVAILABLE:
      return 'Your location is unavailable right now.';
    case error.TIMEOUT:
      return 'Finding your location took too long. Please try again.';
    default:
      return 'Could not get your location.';
  }
}

/**
 * Asks the browser for the user's approximate location.
 * With `auto`, it asks once when the app first loads; `requestLocation` asks again on demand.
 */
export function useGeolocation({ auto = true } = {}) {
  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [error, setError] = useState<string | null>(
    isSupported ? null : 'Your browser does not support location access.',
  );

  // Prevents a second automatic prompt (e.g. React StrictMode runs effects twice in development)
  const hasAutoRequested = useRef(false);

  const requestLocation = useCallback(() => {
    if (!isSupported) {
      setStatus('error');
      setError('Your browser does not support location access.');
      return;
    }

    setStatus('loading');
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: roundCoord(position.coords.latitude), lon: roundCoord(position.coords.longitude) });
        setStatus('success');
      },
      (positionError) => {
        setStatus('error');
        setError(getErrorMessage(positionError));
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60 * 1000 },
    );
  }, [isSupported]);

  useEffect(() => {
    if (!auto || !isSupported || hasAutoRequested.current) return;
    hasAutoRequested.current = true;
    requestLocation();
  }, [auto, isSupported, requestLocation]);

  return { coords, status, error, isSupported, requestLocation };
}
