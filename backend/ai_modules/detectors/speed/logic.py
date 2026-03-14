import numpy as np
from backend.config import Config
import logging

class SpeedDetector:
    def __init__(self, fps):
        self.fps = fps
        # Heuristic: pixels per meter (highly dependent on camera angle)
        self.ppm = 20.0 
        self.vehicle_classes = [2, 3, 5, 7] # car, motorcycle, bus, truck

    def check_violation(self, tracked_detections, tracking_history):
        violations = []
        
        for tracker_id, bbox, cls in zip(tracked_detections.tracker_id, tracked_detections.xyxy, tracked_detections.class_id):
            if cls not in self.vehicle_classes:
                continue
                
            history = tracking_history.get(tracker_id, [])
            # Need at least a few frames of history to calculate speed
            if len(history) < 15:
                continue
                
            # Get start and end points of the recent trajectory slice
            start_pt = history[-15] # (cx, cy, frame_idx)
            end_pt = history[-1]
            
            # Calculate distance in pixels
            dx = end_pt[0] - start_pt[0]
            dy = end_pt[1] - start_pt[1]
            pixel_distance = np.sqrt(dx**2 + dy**2)
            
            # Convert to meters
            meter_distance = pixel_distance / self.ppm
            
            # Calculate time elapsed in seconds based on FPS
            frames_elapsed = end_pt[2] - start_pt[2]
            time_elapsed = frames_elapsed / self.fps
            
            if time_elapsed > 0:
                speed_mps = meter_distance / time_elapsed
                speed_kmh = speed_mps * 3.6
                
                logging.debug(f"ID {tracker_id}: Speed {speed_kmh:.1f} km/h")
                
                if speed_kmh > Config.SPEED_LIMIT:
                    violations.append({
                        "type": "Speed Limit Violation",
                        "bbox": bbox,
                        "tracker_id": tracker_id,
                        "details": f"{speed_kmh:.1f} km/h (Limit: {Config.SPEED_LIMIT})"
                    })
                    
        return violations
