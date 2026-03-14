import numpy as np

class SpeedEstimator:
    def __init__(self, fps, ppx_to_meters=0.1):
        """
        Utility to calculate vehicle speed based on frame-to-frame movement.
        ppx_to_meters: Pixels to meters conversion factor (depends on camera view).
        """
        self.fps = fps
        self.ppx_to_meters = ppx_to_meters
        self.prev_positions = {}  # {track_id: (x, y)}

    def calculate_speed(self, track_id, current_pos):
        """
        Calculate speed of an object given its track_id and current center position.
        """
        if track_id not in self.prev_positions:
            self.prev_positions[track_id] = current_pos
            return 0.0

        prev_pos = self.prev_positions[track_id]
        distance_px = np.linalg.norm(np.array(current_pos) - np.array(prev_pos))
        
        # distance in meters
        distance_m = distance_px * self.ppx_to_meters
        
        # speed in m/s then km/h
        speed_mps = distance_m * self.fps
        speed_kmh = speed_mps * 3.6
        
        self.prev_positions[track_id] = current_pos
        return speed_kmh
