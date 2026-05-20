from fastapi import APIRouter, HTTPException, Query
import httpx
import os
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/weather", tags=["weather"])

WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", "your_api_key_here")
WEATHER_BASE_URL = "http://api.weatherapi.com/v1"


def build_current(data: dict) -> dict:
    return {
        "city": data["location"]["name"],
        "country": data["location"]["country"],
        "region": data["location"]["region"],
        "lat": data["location"]["lat"],
        "lon": data["location"]["lon"],
        "localtime": data["location"]["localtime"],
        "temp_c": data["current"]["temp_c"],
        "temp_f": data["current"]["temp_f"],
        "feels_like_c": data["current"]["feelslike_c"],
        "humidity": data["current"]["humidity"],
        "wind_kph": data["current"]["wind_kph"],
        "wind_dir": data["current"]["wind_dir"],
        "wind_degree": data["current"]["wind_degree"],
        "pressure_mb": data["current"]["pressure_mb"],
        "visibility_km": data["current"]["vis_km"],
        "uv_index": data["current"]["uv"],
        "condition": data["current"]["condition"]["text"],
        "condition_icon": "https:" + data["current"]["condition"]["icon"],
        "condition_code": data["current"]["condition"]["code"],
        "is_day": data["current"]["is_day"],
        "cloud": data["current"]["cloud"],
        "air_quality": {
            "pm2_5": data["current"]["air_quality"].get("pm2_5", 0),
            "pm10": data["current"]["air_quality"].get("pm10", 0),
            "co": data["current"]["air_quality"].get("co", 0),
            "o3": data["current"]["air_quality"].get("o3", 0),
        },
    }


def build_forecast_day(day: dict) -> dict:
    hourly = []
    for hour in day["hour"]:
        hourly.append({
            "time": hour["time"],
            "temp_c": hour["temp_c"],
            "feels_like_c": hour["feelslike_c"],
            "humidity": hour["humidity"],
            "wind_kph": hour["wind_kph"],
            "wind_dir": hour["wind_dir"],
            "wind_degree": hour["wind_degree"],
            "condition": hour["condition"]["text"],
            "condition_icon": "https:" + hour["condition"]["icon"],
            "chance_of_rain": hour["chance_of_rain"],
            "precip_mm": hour["precip_mm"],
            "cloud": hour["cloud"],
            "is_day": hour["is_day"],
        })
    return {
        "date": day["date"],
        "max_temp_c": day["day"]["maxtemp_c"],
        "min_temp_c": day["day"]["mintemp_c"],
        "avg_temp_c": day["day"]["avgtemp_c"],
        "avg_humidity": day["day"]["avghumidity"],
        "max_wind_kph": day["day"]["maxwind_kph"],
        "chance_of_rain": day["day"]["daily_chance_of_rain"],
        "total_precip_mm": day["day"]["totalprecip_mm"],
        "condition": day["day"]["condition"]["text"],
        "condition_icon": "https:" + day["day"]["condition"]["icon"],
        "uv_index": day["day"]["uv"],
        "sunrise": day["astro"]["sunrise"],
        "sunset": day["astro"]["sunset"],
        "hourly": hourly,
    }


@router.get("/current")
async def get_current_weather(city: str = Query(...)):
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{WEATHER_BASE_URL}/current.json",
                params={"key": WEATHER_API_KEY, "q": city, "aqi": "yes"},
            )
            response.raise_for_status()
            return build_current(response.json())
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 400:
                raise HTTPException(status_code=404, detail=f"City '{city}' not found")
            raise HTTPException(status_code=500, detail="Weather service error")


@router.get("/forecast")
async def get_forecast(city: str = Query(...), days: int = Query(7, ge=1, le=10)):
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{WEATHER_BASE_URL}/forecast.json",
                params={"key": WEATHER_API_KEY, "q": city, "days": days, "aqi": "no"},
            )
            response.raise_for_status()
            data = response.json()
            return {
                "city": data["location"]["name"],
                "country": data["location"]["country"],
                "lat": data["location"]["lat"],
                "lon": data["location"]["lon"],
                "forecast": [build_forecast_day(d) for d in data["forecast"]["forecastday"]],
            }
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 400:
                raise HTTPException(status_code=404, detail=f"City '{city}' not found")
            raise HTTPException(status_code=500, detail="Weather service error")


@router.get("/history")
async def get_history(city: str = Query(...), days: int = Query(7, ge=1, le=30)):
    """Fetch past N days of weather history"""
    async with httpx.AsyncClient() as client:
        history_days = []
        today = datetime.utcnow().date()
        try:
            for i in range(days, 0, -1):
                date_str = (today - timedelta(days=i)).strftime("%Y-%m-%d")
                response = await client.get(
                    f"{WEATHER_BASE_URL}/history.json",
                    params={"key": WEATHER_API_KEY, "q": city, "dt": date_str},
                )
                response.raise_for_status()
                data = response.json()
                for d in data["forecast"]["forecastday"]:
                    history_days.append(build_forecast_day(d))

            return {
                "city": city,
                "history": history_days,
            }
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 400:
                raise HTTPException(status_code=404, detail=f"City '{city}' not found")
            raise HTTPException(status_code=500, detail="Weather service error")


@router.get("/search")
async def search_cities(q: str = Query(..., min_length=2)):
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{WEATHER_BASE_URL}/search.json",
                params={"key": WEATHER_API_KEY, "q": q},
            )
            response.raise_for_status()
            return [
                {"id": c["id"], "name": c["name"], "region": c["region"], "country": c["country"], "lat": c["lat"], "lon": c["lon"]}
                for c in response.json()
            ]
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
