# Weather Dashboard

A real-time weather dashboard built with React, TypeScript and Tailwind CSS. Search for any number of cities to see their current weather and a 3-day forecast, or let the app detect your current location automatically.

Weather data comes from the [OpenWeatherMap API](https://openweathermap.org/api) through a small Express proxy, so the API key never reaches the browser.

## Features

- **Multiple cities**: search and display as many cities as you like, side by side.
- **Current weather**: temperature, condition with icon, feels-like, humidity and wind speed.
- **3-day forecast**: daily average, high and low temperatures with the most common condition, grouped by the city's own local date.
- **Current location (bonus)**: on first load the app asks for your location and adds a highlighted **Current location** card. You can also add it later with **Use my current location**.
- **Search validation**: empty searches and duplicate cities are blocked with a clear message.
- **Loading and error states**: each city loads independently with its own spinner. An unknown city shows "City not found." with a **Try again** button, and one failed city never breaks the others.
- **Remove and refresh**: remove any card, or refresh every city at once.
- **Responsive, minimal UI**: cards always fill the width of the search bar.
  - 1 card spans the full width, with current weather and forecast side by side.
  - 2 cards share the row, and large screens fit 3 per row.
  - On phones the cards stack in one column.
- **Accessible**: semantic HTML, labelled controls, visible keyboard focus and screen-reader friendly text.

## Technology Stack

| Area | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, Lucide React icons |
| API proxy | Express 5, dotenv, tsx |
| Data | OpenWeatherMap Current Weather and 5-day / 3-hour Forecast APIs |
| HTTP | Native Fetch API with async/await |
| Tooling | oxlint, concurrently |

## Project Structure

```
weather-dashboard/
├── server/
│   └── index.ts                 # Express proxy: /api/weather and /api/forecast (port 3001)
├── src/
│   ├── components/
│   │   ├── EmptyState.tsx       # Shown before any city is added
│   │   ├── ErrorMessage.tsx     # Error text with optional "Try again"
│   │   ├── ForecastCard.tsx     # One forecast day
│   │   ├── LoadingSpinner.tsx   # Loading indicator
│   │   ├── SearchBar.tsx        # City search with validation
│   │   └── WeatherCard.tsx      # Current weather + 3-day forecast for one city
│   ├── hooks/
│   │   ├── useGeolocation.ts    # Browser Geolocation API (permission, errors, rounding)
│   │   └── useWeatherDashboard.ts # List of cities with per-city loading/error state
│   ├── services/
│   │   └── weatherService.ts    # Typed fetch functions for the /api proxy
│   ├── types/
│   │   └── weather.ts           # WeatherData, ForecastData, ForecastDay, ...
│   ├── utils/
│   │   └── forecastHelper.ts    # Turns 3-hour forecasts into 3 daily summaries
│   ├── App.tsx                  # Dashboard layout
│   ├── index.css                # Tailwind import and base styles
│   └── main.tsx                 # React entry point
├── public/
│   └── favicon.svg
├── .env.example                 # Environment variable template
├── index.html
├── package.json
├── postcss.config.js            # Tailwind CSS (PostCSS plugin)
├── tsconfig*.json               # TypeScript config for app and server
└── vite.config.ts               # Vite config, proxies /api to Express
```

## How It Works

```
Browser (React, :5173) ──/api/*──▶ Vite dev proxy ──▶ Express (:3001) ──▶ OpenWeatherMap
                                                        (adds API key)
```

1. The React app calls `/api/weather` and `/api/forecast` with either `?city=London` or `?lat=9.03&lon=38.74`.
2. Vite forwards `/api/*` to the Express server.
3. Express validates the query, adds the API key from `.env`, calls OpenWeatherMap in metric units and returns the JSON. Errors come back with clear messages and status codes:

   | Status | Meaning |
   | --- | --- |
   | 400 | Invalid input |
   | 401 | Invalid API key |
   | 404 | City not found |
   | 500 | Missing API key |
   | 502 | OpenWeatherMap unreachable |

4. `forecastHelper` groups the 40 forecast entries by the city's local date and summarizes the next three days.

## Prerequisites

- [Node.js](https://nodejs.org/) **20.19+** or **22.12+** (required by Vite 8)
- npm
- A free OpenWeatherMap API key

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hermi-git/weather-dashboard.git
cd weather-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get an OpenWeatherMap API key

1. Create a free account at [openweathermap.org](https://home.openweathermap.org/users/sign_up).
2. Open **API keys** in your account: [home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys).
3. Copy the default key, or generate a new one.

> New keys can take from a few minutes up to about two hours to activate. Until then the API answers `401 Invalid API key`.

### 4. Configure environment variables

Copy the template and add your key:

```bash
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env`.

```env
OPENWEATHER_API_KEY=your_api_key_here
```

| Variable | Required | Description |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | Yes | Your OpenWeatherMap API key. Read only by the Express server. |

### 5. Start the app

```bash
npm run dev
```

This starts the Vite dev server on http://localhost:5173 and the Express proxy on http://localhost:3001 together. Open http://localhost:5173 in your browser.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite client and the Express API server together |
| `npm run dev:client` | Start only the Vite dev server (port 5173) |
| `npm run dev:server` | Start only the Express API proxy (port 3001), restarting on changes |
| `npm run build` | Type-check the project and build the frontend into `dist/` |
| `npm run preview` | Serve the production build locally. Run `npm run dev:server` alongside it for API calls. |
| `npm run lint` | Lint the project with oxlint |

## Development Notes

- **API endpoints** (Express, also reachable through Vite at `/api/...`):
  - `GET /api/weather?city={name}` or `?lat={lat}&lon={lon}`: current weather
  - `GET /api/forecast?city={name}` or `?lat={lat}&lon={lon}`: 5-day / 3-hour forecast
- **Data flow:**
  1. `weatherService` fetches the data.
  2. `useWeatherDashboard` manages the cities and processes forecasts with `forecastHelper`.
  3. Presentational components render the result.
- **Geolocation:**
  - The browser asks for permission once on first load. If you deny it, the dashboard keeps working and search is unaffected.
  - Coordinates are rounded to about 1 km before use.
  - To allow location again, click the icon left of the address bar and set **Location** to **Allow**, then reload.
- **Testing quickly:** open http://localhost:5173/api/weather?city=London to check that the proxy and your key work.

## Security

- The API key is stored only in `.env` and used only in `server/index.ts`. It is never bundled into the frontend: the browser only talks to `/api/*`.
- `.env` is listed in `.gitignore`. Never commit it. Share `.env.example` instead.
- No CORS setup is needed, because the browser calls the same origin and Vite proxies requests to Express.

## License

MIT
