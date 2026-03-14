class WrongWayDetector:
    def __init__(self, entry_point, exit_point):
        """
        Logic to detect wrong way driving.
        entry_point: (x, y) coordinates of expected entry
        exit_point: (x, y) coordinates of expected exit
        """
        self.expected_vector = (exit_point[0] - entry_point[0], exit_point[1] - entry_point[1])
        self.prev_positions = {} # {track_id: (x, y)}

    def check_violation(self, track_id, current_pos, bbox):
        """
        Compare movement vector with expected vector.
        """
        if track_id not in self.prev_positions:
            self.prev_positions[track_id] = current_pos
            return None

        prev_pos = self.prev_positions[track_id]
        move_vector = (current_pos[0] - prev_pos[0], current_pos[1] - prev_pos[1])
        
        # Dot product to check direction parity
        dot_product = move_vector[0] * self.expected_vector[0] + move_vector[1] * self.expected_vector[1]
        
        if dot_product < -50: # Threshold for moving in opposite direction
            return {
                "type": "Wrong Way",
                "vehicle_id": track_id,
                "bbox": bbox
            }
        
        self.prev_positions[track_id] = current_pos
        return None
