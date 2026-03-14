from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.db import engine, Base
from routes import auth, admin, complaint, stream

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Traffic Violation Monitoring API")

# Configure CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin Management"])
app.include_router(complaint.router, prefix="/api/complaints", tags=["Complaints & Violations"])
app.include_router(stream.router, prefix="/api/stream", tags=["Camera Feed"])

@app.get("/")
def root():
    return {"message": "Traffic Violation API Online"}
