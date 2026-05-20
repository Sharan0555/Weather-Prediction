from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr, validator
import re

from models.database import get_db, User, FavoriteCity, WeatherAlert
from auth.jwt_handler import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    email: str
    username: str
    password: str

    @validator("password")
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @validator("username")
    def username_valid(cls, v):
        if not re.match(r"^[a-zA-Z0-9_]{3,20}$", v):
            raise ValueError("Username: 3-20 chars, letters/numbers/underscore only")
        return v


class LoginRequest(BaseModel):
    email: str
    password: str


class FavoriteCityRequest(BaseModel):
    city_name: str
    country: str = ""
    lat: float = 0.0
    lon: float = 0.0


class AlertRequest(BaseModel):
    city_name: str
    alert_type: str   # "temp_below", "temp_above", "rain"
    threshold: float = None


@router.post("/register")
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    # Check existing
    existing = await db.execute(
        select(User).where((User.email == body.email) | (User.username == body.username))
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email or username already taken")

    user = User(
        email=body.email,
        username=body.username,
        hashed_password=hash_password(body.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user.id, "email": user.email, "username": user.username},
    }


@router.post("/login")
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": str(user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user.id, "email": user.email, "username": user.username},
    }


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "email": current_user.email, "username": current_user.username}


# --- Favorites ---
@router.get("/favorites")
async def get_favorites(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(FavoriteCity).where(FavoriteCity.user_id == current_user.id))
    favs = result.scalars().all()
    return [{"id": f.id, "city_name": f.city_name, "country": f.country, "lat": f.lat, "lon": f.lon} for f in favs]


@router.post("/favorites")
async def add_favorite(body: FavoriteCityRequest, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    existing = await db.execute(
        select(FavoriteCity).where(
            FavoriteCity.user_id == current_user.id,
            FavoriteCity.city_name == body.city_name
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="City already in favorites")
    fav = FavoriteCity(user_id=current_user.id, **body.dict())
    db.add(fav)
    await db.commit()
    await db.refresh(fav)
    return {"id": fav.id, "city_name": fav.city_name, "country": fav.country}


@router.delete("/favorites/{fav_id}")
async def remove_favorite(fav_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(FavoriteCity).where(FavoriteCity.id == fav_id, FavoriteCity.user_id == current_user.id)
    )
    fav = result.scalar_one_or_none()
    if not fav:
        raise HTTPException(status_code=404, detail="Favorite not found")
    await db.delete(fav)
    await db.commit()
    return {"message": "Removed"}


# --- Alerts ---
@router.get("/alerts")
async def get_alerts(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(WeatherAlert).where(WeatherAlert.user_id == current_user.id))
    alerts = result.scalars().all()
    return [{"id": a.id, "city_name": a.city_name, "alert_type": a.alert_type, "threshold": a.threshold, "is_active": a.is_active} for a in alerts]


@router.post("/alerts")
async def create_alert(body: AlertRequest, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    alert = WeatherAlert(user_id=current_user.id, **body.dict())
    db.add(alert)
    await db.commit()
    await db.refresh(alert)
    return {"id": alert.id, "city_name": alert.city_name, "alert_type": alert.alert_type, "threshold": alert.threshold}


@router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(WeatherAlert).where(WeatherAlert.id == alert_id, WeatherAlert.user_id == current_user.id)
    )
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    await db.delete(alert)
    await db.commit()
    return {"message": "Deleted"}
