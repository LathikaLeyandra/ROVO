from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from database.db import get_db
import models, schemas
from dependencies import get_current_user, get_current_admin
import shutil
import uuid
import os
from typing import List

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=schemas.ComplaintOut)
def upload_complaint(
    location: str = Form(...),
    violation_type: str = Form(...),
    video: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Save video file
    file_ext = video.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(video.file, buffer)
        
    # Import the mock AI processor
    import sys
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
    try:
        from ai_module.detect import process_video_mock
        ai_result = process_video_mock(file_path)
    except Exception as e:
        print(f"AI Import error: {e}")
        # Fallback to local mock if import fails
        ai_result = {
            "status": "success",
            "data": {
                "number_plate": "MH-12-AB-1234",
                "violation": violation_type,
                "speed": "65 km/h",
                "helmet_violation": "N/A"
            }
        }
    
    status = "Pending"
    detected_plate = "PENDING"
    violation = violation_type
    
    if ai_result["status"] == "error":
        status = "Invalid Evidence"
        violation = "Tampering Detected"
    else:
        detected_plate = ai_result["data"]["number_plate"]
        violation = ai_result["data"]["violation"]
    
    new_complaint = models.Complaint(
        user_id=current_user.id,
        video_path=file_path,
        location=location,
        violation_type=violation,
        status=status,
        detected_plate=detected_plate
    )
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)
    
    return new_complaint

@router.get("/", response_model=List[schemas.ComplaintOut])
def get_complaints(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Admins see all pending/verified, users see only their own.
    if current_user.role in ["admin", "super_admin"]:
        return db.query(models.Complaint).all()
    else:
        # Hide the exact number plate from regular users by redacting it or nulling it
        complaints = db.query(models.Complaint).filter(models.Complaint.user_id == current_user.id).all()
        for c in complaints:
            if c.detected_plate:
                c.detected_plate = "********"
        return complaints

@router.put("/{complaint_id}/verify", response_model=schemas.ComplaintOut)
def verify_complaint(complaint_id: int, status_update: schemas.ComplaintUpdateStatus, db: Session = Depends(get_db), current_admin: models.User = Depends(get_current_admin)):
    complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    complaint.status = status_update.status
    db.commit()
    db.refresh(complaint)
    return complaint
