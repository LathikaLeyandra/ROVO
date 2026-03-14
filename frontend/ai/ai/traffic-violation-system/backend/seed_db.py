import os
from database.db import SessionLocal, engine, Base
import models
import auth_utils

# Ensure tables exist
Base.metadata.create_all(bind=engine)

def seed_super_admin():
    db = SessionLocal()
    email = "superadmin@gmail.com"
    password = "123456"
    police_id = "SA-001"
    
    # Check if a user with this police_id already exists via Admin profile
    admin_profile = db.query(models.Admin).filter(models.Admin.police_id == police_id).first()
    
    if admin_profile:
        print(f"Found existing admin with police_id {police_id}. Updating credentials...")
        user = db.query(models.User).filter(models.User.id == admin_profile.user_id).first()
        if user:
            user.email = email
            user.password = auth_utils.get_password_hash(password)
            user.role = "super_admin"
            db.commit()
            print("Super admin credentials updated.")
    else:
        # Check if email exists
        user = db.query(models.User).filter(models.User.email == email).first()
        if not user:
            print("Creating default super admin...")
            hashed_password = auth_utils.get_password_hash(password)
            user = models.User(
                email=email,
                password=hashed_password,
                role="super_admin"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            
            admin_profile = models.Admin(
                user_id=user.id,
                name="Super Admin 01",
                police_id=police_id,
                status="approved"
            )
            db.add(admin_profile)
            db.commit()
            print("Super admin created successfully.")
        else:
            print(f"User with email {email} already exists but no matching admin profile. Updating...")
            user.password = auth_utils.get_password_hash(password)
            user.role = "super_admin"
            db.commit()
            
    db.close()

if __name__ == "__main__":
    seed_super_admin()
