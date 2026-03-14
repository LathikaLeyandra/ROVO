from ultralytics import YOLO
import cv2

class YOLOv8Detector:
    def __init__(self, model_path='yolov8n.pt'):
        """
        Initialize the YOLOv8 detector with a specified model.
        """
        self.model = YOLO(model_path)

    def detect(self, frame, conf=0.5):
        """
        Perform detection on a single frame.
        Returns the results object from ultralytics.
        """
        results = self.model(frame, conf=conf)
        return results

    def get_detections(self, frame, conf=0.5):
        """
        Perform detection and return a list of detections in a convenient format.
        Format: [[x1, y1, x2, y2, confidence, class_id], ...]
        """
        results = self.detect(frame, conf=conf)
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = box.conf[0].item()
                cls = box.cls[0].item()
                detections.append([x1, y1, x2, y2, conf, int(cls)])
        return detections
