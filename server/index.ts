import 'dotenv/config';
import express, { type Request, type Response } from 'express';

const PORT = 3001;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

const app = express();

type Endpoint = 'weather' | 'forecast';

/**
 * Builds the OpenWeatherMap query from either `city` or `lat` + `lon`.
 * Returns an error message string when the query is invalid.
 */
function buildQuery(query: Request['query']): URLSearchParams | string {
  const { city, lat, lon } = query;

  if (typeof city === 'string' && city.trim() !== '') {
    return new URLSearchParams({ q: city.trim() });
  }

  if (typeof lat === 'string' && typeof lon === 'string') {
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      lat.trim() === '' ||
      lon.trim() === '' ||
      Number.isNaN(latitude) ||
      Number.isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return 'Invalid coordinates. "lat" must be between -90 and 90 and "lon" between -180 and 180.';
    }

    return new URLSearchParams({ lat: String(latitude), lon: String(longitude) });
  }

  return 'Provide either a "city" or both "lat" and "lon" query parameters.';
}

/** Creates a route handler that forwards the request to an OpenWeatherMap endpoint. */
function proxyTo(endpoint: Endpoint) {
  return async (req: Request, res: Response) => {
    if (!API_KEY) {
      res.status(500).json({ message: 'Server is missing the OPENWEATHER_API_KEY environment variable.' });
      return;
    }

    const params = buildQuery(req.query);
    if (typeof params === 'string') {
      res.status(400).json({ message: params });
      return;
    }

    params.set('units', 'metric');
    params.set('appid', API_KEY);

    try {
      const response = await fetch(`${OPENWEATHER_BASE_URL}/${endpoint}?${params}`);
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        const message =
          response.status === 404
            ? 'City not found.'
            : response.status === 401
              ? 'Invalid OpenWeatherMap API key.'
              : (data?.message ?? 'Failed to fetch weather data.');
        res.status(response.status).json({ message });
        return;
      }

      res.json(data);
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      res.status(502).json({ message: 'Unable to reach the weather service. Please try again later.' });
    }
  };
}

app.get('/api/weather', proxyTo('weather'));
app.get('/api/forecast', proxyTo('forecast'));

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Endpoint not found.' });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  if (!API_KEY) {
    console.warn('Warning: OPENWEATHER_API_KEY is not set. Copy .env.example to .env and add your key.');
  }
});
