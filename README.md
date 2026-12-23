# Weather Dashboard

A real-time weather dashboard application built with React 19, TypeScript, and Tailwind CSS.

## Features

- Real-time weather data for multiple cities
- 3-day weather forecast
- City search functionality
- Geolocation support for automatic weather detection
- Responsive, mobile-first design
- Clean and minimal UI

## Technology Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Express** - API proxy server
- **OpenWeatherMap API** - Weather data source
- **Lucide React** - Icon library

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenWeatherMap API key

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd weather-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Add your OpenWeatherMap API key to the `.env` file:

```
OPENWEATHER_API_KEY=your_api_key_here
```

**How to get an API key:**
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to API keys section
4. Generate a new API key
5. Copy and paste it into your `.env` file

### 4. Run the development server

```bash
npm run dev
```

This will start both the Vite development server (port 5173) and the Express API proxy server (port 3001).

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Available Scripts

- `npm run dev` - Start both client and server in development mode
- `npm run dev:client` - Start only the Vite development server
- `npm run dev:server` - Start only the Express API proxy server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run the linter

## Project Structure

```
weather-dashboard/
├── src/                      # React frontend source
│   ├── components/          # UI components
│   ├── hooks/               # Custom React hooks
│   ├── services/            # API service layer
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Helper functions
│   ├── App.tsx              # Main application component
│   ├── App.css              # Application styles
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles and Tailwind directives
├── server/                  # Express API proxy server
│   └── index.ts             # Server entry point
├── public/                  # Static assets
├── dist/                    # Production build output
├── .env                     # Environment variables (not in git)
├── .env.example             # Environment variables template
├── package.json             # Dependencies and scripts
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
├── tsconfig.json            # TypeScript configuration
└── README.md                # This file
```

## Development

The project uses a simple architecture:

- **Frontend**: React application built with Vite, running on port 5173
- **Backend**: Express proxy server running on port 3001
- **API Proxy**: The Express server proxies requests to OpenWeatherMap API to keep the API key secure

Vite is configured to proxy `/api/*` requests to the Express server automatically.

## Security

The OpenWeatherMap API key is stored server-side in the `.env` file and never exposed to the frontend. The Express proxy server handles all external API requests.

**Important**: Never commit your `.env` file to version control. The `.gitignore` file is configured to exclude it.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
