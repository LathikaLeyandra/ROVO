import numpy as np
import logging

class WrongWayDetector:
    def __init__(self):
        # Default lane direction vector
        # (dx, dy) -> (0, 1) means traffic should flow downwards
        # In an image coordinate system, y increases downwards.
        self.expected_vector = np.array([0, 1])
        self.vehicle_classes = [2, 3, 5, 7] # car, motorcycle, bus, truck

    def check_violation(self, tracked_detections, tracking_history):
        violations = []
        
        for tracker_id, bbox, cls in zip(tracked_detections.tracker_id, tracked_detections.xyxy, tracked_detections.class_id):
            if cls not in self.vehicle_classes:
                continue
                
            history = tracking_history.get(tracker_id, [])
            # Need a decent history to establish a reliable trajectory
            if len(history) < 20: 
                continue
                
            start_pt = history[-20] # Older point
            end_pt = history[-1]    # Current point
            
            # Calculate actual movement vector
            dx = end_pt[0] - start_pt[0]
            dy = end_pt[1] - start_pt[1]
            actual_vector = np.array([dx, dy])
            
            # Prevent division by zero
            norm_actual = np.linalg.norm(actual_vector)
            if norm_actual == 0:
                continue
                
            actual_vector_normalized = actual_vector / norm_actual
            
            # Calculate dot product with expected vector
            # Dot product of normalized vectors gives cos(theta)
            # 1 -> parallel, -1 -> anti-parallel (wrong way)
            dot_product = np.dot(actual_vector_normalized, self.expected_vector)
            
            # If the angle is > roughly 135 degrees (cos(135) ≈ -0.7)
            if dot_product < -0.6: 
                # Ensure they actually moved a significant pixel distance first
                if norm_actual > 50:
                    logging.debug(f"ID {tracker_id}: Wrong way driving detected (Dot: {dot_product:.2f})")
                    violations.append({
                        "type": "Wrong Side Driving",
                        "bbox": bbox,
                        "tracker_id": tracker_id,
                        "details": f"Moving against expected traffic flow"
                    })
                    
        return violations
