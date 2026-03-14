from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = "user"

class UserOut(BaseModel):
    id: int
    email: EmailStr
    role: str

    class Config:
        orm_mode = True

class AdminRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    police_id: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

# Admin Schemas
class AdminOut(BaseModel):
    id: int
    user_id: int
    name: str
    police_id: str
    status: str
    user: UserOut

    class Config:
        orm_mode = True

# Complaint Schemas
class ComplaintCreate(BaseModel):
    location: str

class ComplaintOut(BaseModel):
    id: int
    user_id: int
    video_path: str
    location: str
    violation_type: str
    status: str
    detected_plate: Optional[str] = None
    timestamp: datetime

    class Config:
        orm_mode = True

class ComplaintUpdateStatus(BaseModel):
    status: str
