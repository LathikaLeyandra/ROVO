from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database.db import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(String, default="user") # user, admin, super_admin

    admin_profile = relationship("Admin", back_populates="user", uselist=False)
    complaints = relationship("Complaint", back_populates="user")

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    police_id = Column(String, unique=True, index=True)
    status = Column(String, default="pending") # pending, approved

    user = relationship("User", back_populates="admin_profile")

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    video_path = Column(String)
    location = Column(String)
    violation_type = Column(String)
    status = Column(String, default="Pending") # Pending, Verified by Officer, Invalid Evidence
    detected_plate = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="complaints")
