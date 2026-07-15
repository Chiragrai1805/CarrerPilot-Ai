# backend/profile.py
from sqlalchemy.orm import Session
from database import SessionLocal
from models import UserProfile

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_profile(user_id: int, db: Session):
    return db.query(UserProfile).filter(UserProfile.user_id == user_id).first()

def save_profile(user_id: int, data: dict, db: Session):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if profile:
        for key, value in data.items():
            setattr(profile, key, value)
    else:
        profile = UserProfile(user_id=user_id, **data)
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile