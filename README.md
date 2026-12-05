# SkyCast Weather App

SkyCast is a full-stack weather application for checking current conditions, forecasts, and weather-based outfit recommendations. It also includes account management, an app information page, notifications, and an interactive Earth view.

## Features

- Current weather and location search
- Live conditions refresh every 15 minutes while the weather page is open
- Horizontally scrollable forecast samples and a summarized five-day outlook
- Animated weather scenes that respond to current conditions and local day/night
- Weather details, including feels-like temperature, humidity, wind, pressure, and visibility when available
- Outfit recommendations based on available weather data
- User registration, sign-in, password reset, and session management
- App information page with the weather provider and developer contact
- Interactive Earth/globe view
- Responsive React interface for desktop and mobile

Weather and forecast information is provided by the configured weather API and may be delayed or inaccurate. Do not rely on SkyCast for emergency or safety-critical decisions.

## Tech Stack

- **Frontend:** React 18, React Router, Vite, CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL with Prisma ORM
- **Weather provider:** OpenWeatherMap (configured with `WEATHER_API_KEY`)

## Local Development

### Requirements

- Node.js and npm
- PostgreSQL
- An OpenWeatherMap API key

### Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL`, a secure `JWT_SECRET`, and `WEATHER_API_KEY`. Configure SMTP values if password-reset email delivery is needed.

Apply the database migrations and start the API:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

The backend uses port `3001` by default.

### Configure the frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend uses Vite's default development URL, `http://localhost:5173`. Check `frontend/.env` if your backend runs at a different URL. Never commit `.env` files or real credentials.

## Checks

Run the backend tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

## Developer

**Daniel Kamau**

[danielkamau.dev@gmail.com](mailto:danielkamau.dev@gmail.com)
