# SkyCast Weather App

Full-stack weather app with a React/Vite frontend and FastAPI backend. The backend uses WeatherAPI for live weather data and SQLite for user auth, favorites, and alerts.

## Project Structure

```text
backend/
  auth/
    jwt_handler.py
  models/
    database.py
  routers/
    auth.py
    weather.py
  .env.example
  main.py
  requirements.txt

frontend/
  src/
    components/
      auth/
      charts/
      CurrentWeather.jsx
      ForecastCards.jsx
      SearchBar.jsx
    context/
    hooks/
      useWeather.js
    pages/
      Home.jsx
    utils/
      api.js
      weatherHelpers.js
    App.jsx
    index.css
    main.jsx
  index.html
  package.json
  vite.config.js
```

## Backend Setup

```bash
cd "/Users/sharanpatil/Documents/weather prediction/backend"
python3 -m pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and add your keys:

```env
WEATHER_API_KEY=your_weatherapi_key
SECRET_KEY=change_this_secret_key
```

Run the backend:

```bash
cd "/Users/sharanpatil/Documents/weather prediction/backend"
uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000/
```

API docs:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

Open a second terminal:

```bash
cd "/Users/sharanpatil/Documents/weather prediction/frontend"
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Frontend URL:

```text
http://127.0.0.1:5173/
```

## Useful Commands

Build frontend:

```bash
cd "/Users/sharanpatil/Documents/weather prediction/frontend"
npm run build
```

Check backend syntax:

```bash
cd "/Users/sharanpatil/Documents/weather prediction"
python3 -m py_compile backend/main.py backend/routers/weather.py backend/routers/auth.py backend/models/database.py backend/auth/jwt_handler.py
```

Verify API root:

```bash
curl -sS http://127.0.0.1:8000/
```

Verify weather endpoint:

```bash
curl -sS "http://127.0.0.1:8000/api/weather/current?city=Mumbai"
```

Verify frontend proxy:

```bash
curl -sS "http://127.0.0.1:5173/api/weather/current?city=Mumbai"
```

## Main Endpoints

Weather:

```text
GET /api/weather/current?city=Mumbai
GET /api/weather/forecast?city=Mumbai&days=7
GET /api/weather/history?city=Mumbai&days=1
GET /api/weather/search?q=Mumbai
```

Auth:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Favorites:

```text
GET    /api/auth/favorites
POST   /api/auth/favorites
DELETE /api/auth/favorites/{fav_id}
```

Alerts:

```text
GET    /api/auth/alerts
POST   /api/auth/alerts
DELETE /api/auth/alerts/{alert_id}
```

## Screenshots

Current weather view:

![Current weather view](docs/screenshots/current-weather.png)

Forecast view:

![Forecast view](docs/screenshots/forecast.png)

## Notes

Do not commit `backend/.env`, `backend/weather.db`, `frontend/node_modules`, or `frontend/dist`. These are ignored by `.gitignore`.
