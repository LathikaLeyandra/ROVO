import cv2
import json
import time
import os
import random
import uuid

def process_video_mock(video_path: str):
    """
    Mock AI pipeline that simulates YOLOv8 + DeepSORT + EasyOCR
    Output JSON format containing number_plate, violation, speed, helmet_violation.
    """
    
    # 1. Video Tampering Simulation Check
    # Simulate checking abnormal FPS or missing metadata
    tampering_detected = random.choice([True, False, False, False, False]) # 20% chance to simulate tampering mock
    if tampering_detected:
        return {
            "status": "error",
            "message": "Invalid Evidence: Video tampering detected (abnormal frame rate)."
        }
        
    # 2. Simulate processing time
    print(f"Starting AI sequence for {video_path}...")
    time.sleep(2) # Simulate heavy processing
    
    # 3. Simulate outputs based on random conditions
    violations = ["Running Red Light", "Illegal U-Turn", "Speeding", "Parking Violation", "Helmet Violation", "Triple Riding"]
    plates = ["MH-12-AB-1234", "NY-TRK-882", "KL-22-Y-773", "BXZ-9041", "UNK-PLATE"]
    
    detected_violation = random.choice(violations)
    detected_plate = random.choice(plates)
    speed_kmh = random.randint(30, 120)
    helmet = "Yes" if "Helmet" in detected_violation else "N/A"
    
    result = {
        "status": "success",
        "data": {
            "number_plate": detected_plate,
            "violation": detected_violation,
            "speed": f"{speed_kmh} km/h",
            "helmet_violation": helmet,
            "confidence_score": round(random.uniform(0.75, 0.99), 2)
        }
    }
    
    print(f"AI Analysis Complete: {json.dumps(result, indent=2)}")
    return result

if __name__ == "__main__":
    # Test script standalone
    res = process_video_mock("sample.mp4")
    print(res)
