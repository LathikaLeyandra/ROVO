class TrafficSignalDetector:
    def __init__(self, signal_state='RED', stop_line_y=400):
        """
        Logic to detect traffic signal violations.
        """
        self.signal_state = signal_state
        self.stop_line_y = stop_line_y

    def check_violation(self, vehicle_pos, bbox):
        """
        If signal is RED and vehicle crosses stop line, it's a violation.
        """
        if self.signal_state == 'RED' and vehicle_pos[1] > self.stop_line_y:
            return {
                "type": "Signal Violation",
                "bbox": bbox
            }
        return None
