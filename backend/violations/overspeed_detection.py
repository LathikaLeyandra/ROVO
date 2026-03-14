class OverspeedDetector:
    def __init__(self, speed_limit=60.0):
        """
        Logic to detect overspeeding.
        """
        self.speed_limit = speed_limit

    def check_violation(self, vehicle_id, current_speed, bbox):
        """
        If current_speed exceeds speed_limit, it's a violation.
        """
        if current_speed > self.speed_limit:
            return {
                "type": "Overspeeding",
                "vehicle_id": vehicle_id,
                "speed": current_speed,
                "bbox": bbox
            }
        return None
