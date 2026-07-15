from sqlalchemy import Column, Integer, String, Boolean
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False)
    otp = Column(String(6), nullable=True)

    # Add this to your existing models.py file

from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id              = Column(Integer, primary_key=True, index=True)
    user_id         = Column(Integer, unique=True, index=True)  # link to your users table
    name            = Column(String(100), nullable=True)
    college         = Column(String(200), nullable=True)
    branch          = Column(String(100), nullable=True)
    current_year    = Column(String(10),  nullable=True)
    cgpa            = Column(Float,       nullable=True)
    leetcode_solved = Column(Integer,     nullable=True)
    career_path     = Column(String(100), nullable=True)
    skills          = Column(Text,        nullable=True)
    experience      = Column(Text,        nullable=True)