from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.db import get_db
import models, schemas
from dependencies import get_current_super_admin

router = APIRouter()

@router.get("/requests", response_model=list[schemas.AdminOut])
def get_admin_requests(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_super_admin)):
    admins = db.query(models.Admin).all()
    return admins

@router.post("/approve/{admin_id}")
def approve_admin(admin_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_super_admin)):
    admin = db.query(models.Admin).filter(models.Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
        
    admin.status = "approved"
    db.commit()
    return {"message": f"Admin {admin.name} approved successfully"}

@router.post("/deny/{admin_id}")
def deny_admin(admin_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_super_admin)):
    admin = db.query(models.Admin).filter(models.Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
        
    user = db.query(models.User).filter(models.User.id == admin.user_id).first()
    
    # Delete the pending admin profile and the associated user account
    db.delete(admin)
    db.delete(user)
    db.commit()
    return {"message": f"Admin request denied and account deleted"}
