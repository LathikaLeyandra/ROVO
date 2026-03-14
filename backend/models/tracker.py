from deep_sort_realtime.deepsort_tracker import DeepSort

class ObjectTracker:
    def __init__(self, max_age=30, n_init=3, nms_max_overlap=1.0, max_cosine_distance=0.2):
        """
        Initialize the DeepSORT tracker.
        """
        self.tracker = DeepSort(
            max_age=max_age,
            n_init=n_init,
            nms_max_overlap=nms_max_overlap,
            max_cosine_distance=max_cosine_distance,
            nn_budget=None,
            override_track_class=None,
            clock=None,
            today=None
        )

    def update(self, detections, frame):
        """
        Update the tracker with new detections.
        detections format: [[x1, y1, x2, y2, confidence, class_id], ...]
        Returns a list of active tracks.
        """
        # Convert detections to DeepSORT format: [([x, y, w, h], conf, cls), ...]
        formatted_detections = []
        for det in detections:
            x1, y1, x2, y2, conf, cls = det
            w = x2 - x1
            h = y2 - y1
            formatted_detections.append(([x1, y1, w, h], conf, cls))

        tracks = self.tracker.update_tracks(formatted_detections, frame=frame)
        return tracks
