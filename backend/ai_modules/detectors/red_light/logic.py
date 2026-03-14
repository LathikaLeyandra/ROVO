import numpy as np
import cv2
import logging

class RedLightDetector:
    def __init__(self):
        self.stop_line_y = 600 # Heuristic: Y-coordinate of the intersection stop line
        self.vehicle_classes = [2, 3, 5, 7]
        self.traffic_light_class = 9 # COCO class for traffic light
        self.red_state = False

    def check_violation(self, tracked_detections, frame):
        violations = []
        
        # 1. Check Traffic Light State
        # Find all traffic light detections
        lights = [bbox for bbox, cls in zip(tracked_detections.xyxy, tracked_detections.class_id) if cls == self.traffic_light_class]
        
        self.red_state = False
        for l_bbox in lights:
            if self._is_light_red(l_bbox, frame):
                self.red_state = True
                break
                
        # 2. Check for crossings if light is Red
        if self.red_state:
            for tracker_id, bbox, cls in zip(tracked_detections.tracker_id, tracked_detections.xyxy, tracked_detections.class_id):
                if cls not in self.vehicle_classes:
                    continue
                    
                rx1, ry1, rx2, ry2 = bbox
                # If the vehicle's bottom edge (ry2) is crossing the stop line
                # Note: A real system requires tracking the direction (e.g. they were above, now below)
                # For this simplified heuristic, we check if they are near the line
                if abs(ry2 - self.stop_line_y) < 20: 
                    logging.debug(f"ID {tracker_id}: Red Light Crossing detected at Y={ry2:.1f}")
                    violations.append({
                        "type": "Red Light Crossing",
                        "bbox": bbox,
                        "tracker_id": tracker_id,
                        "details": f"Vehicle crossed stop line while signal was RED."
                    })
                    
        return violations

    def _is_light_red(self, bbox, frame):
        x1, y1, x2, y2 = map(int, bbox)
        h, w, _ = frame.shape
        crop = frame[max(0, y1):min(h, y2), max(0, x1):min(w, x2)]
        
        if crop.size == 0:
            return False
            
        # Convert to HSV for better color thresholding
        hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
        
        # Red color spans two ranges in HSV
        lower_red1 = np.array([0, 70, 50])
        upper_red1 = np.array([10, 255, 255])
        lower_red2 = np.array([170, 70, 50])
        upper_red2 = np.array([180, 255, 255])
        
        mask1 = cv2.inRange(hsv, lower_red1, upper_red1)
        mask2 = cv2.inRange(hsv, lower_red2, upper_red2)
        red_mask = mask1 + mask2
        
        # Calculate ratio of red pixels to total pixels in the crop
        red_ratio = cv2.countNonZero(red_mask) / (crop.shape[0] * crop.shape[1])
        
        # Heuristic: If > 10% of the traffic light crop is red, it's active
        is_red = red_ratio > 0.1
        if is_red:
             logging.debug(f"Traffic light at {bbox} is RED (ratio: {red_ratio:.2f})")
             
        return is_red
