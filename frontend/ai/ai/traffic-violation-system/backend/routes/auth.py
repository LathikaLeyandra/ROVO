from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database.db import get_db
import models, schemas, auth_utils
from datetime import timedelta

router = APIRouter()

@router.post("/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = auth_utils.get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        password=hashed_password,
        role=user.role if user.role else "user"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/register/admin", response_model=schemas.UserOut)
def register_admin(admin_data: schemas.AdminRegister, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == admin_data.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    db_police = db.query(models.Admin).filter(models.Admin.police_id == admin_data.police_id).first()
    if db_police:
        raise HTTPException(status_code=400, detail="Police ID already registered")

    hashed_password = auth_utils.get_password_hash(admin_data.password)
    # create base user with admin role
    new_user = models.User(
        email=admin_data.email,
        password=hashed_password,
        role="admin"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # create pending admin profile
    new_admin = models.Admin(
        user_id=new_user.id,
        name=admin_data.name,
        police_id=admin_data.police_id,
        status="pending"
    )
    db.add(new_admin)
    db.commit()
    
    return new_user

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    if not auth_utils.verify_password(form_data.password, user.password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    # If it's an admin, restrict login until approved
    if user.role == "admin":
        if not user.admin_profile or user.admin_profile.status != "approved":
            raise HTTPException(status_code=403, detail="Admin account is still pending approval.")

    access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}
