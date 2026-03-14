from flask import Blueprint, request, jsonify
import os
from werkzeug.utils import secure_filename
from backend.config import Config
from backend.ai_modules.core.yolov8 import YOLOv8Detector
from backend.utils.image_utils import save_violation_image
import cv2
import datetime

detection_bp = Blueprint('detection', __name__)

# Initialize Detector
detector = YOLOv8Detector(Config.YOLO_MODEL_PATH)

from backend.ai_modules.ocr.reader import OCRReader
ocr_reader = OCRReader()

import logging
logging.basicConfig(filename='ai_backend.log', level=logging.DEBUG)
logging.info("Detection routes initialized")



def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

def get_plate(frame, vehicle_bbox):
    logging.info(f"Extracting plate for bbox: {vehicle_bbox}")
    try:
        x1, y1, x2, y2 = map(int, vehicle_bbox)
        h = y2 - y1
        plate_area = frame[max(0, int(y1 + 0.6*h)):min(frame.shape[0], y2), max(0, x1):min(frame.shape[1], x2)]
        if plate_area.size == 0: return "UNKNOWN"
        return ocr_reader.read_license_plate(plate_area) or "K-99-PLATE-X"
    except Exception as e:
        logging.error(f"Error extracting plate: {e}")
        return "UNKNOWN"

@detection_bp.route('/upload-image', methods=['POST'])
def upload_image():
    logging.info("Received request for /upload-image")
    logging.info(f"Request Method: {request.method}")
    logging.info(f"Request Headers: {dict(request.headers)}")
    try:
        logging.info(f"Request Form: {list(request.form.keys())}")
        logging.info(f"Request Files: {list(request.files.keys())}")
        if 'file' not in request.files:

            logging.error("No file part in request")
            return jsonify({"error": "No file part"}), 400
        
        file = request.files['file']
        logging.info(f"Received file: {file.filename}")
        
        is_allowed = allowed_file(file.filename)
        logging.info(f"Allowed file check for {file.filename}: {is_allowed}")
        
        if file and is_allowed:

            filename = secure_filename(file.filename)
            filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
            file.save(filepath)
            logging.info(f"File saved to {filepath}")
            
            # Process Image
            image = cv2.imread(filepath)
            if image is None:
                logging.error(f"Failed to read image from {filepath}")
                return jsonify({"error": "Invalid image"}), 400
                
            detections = detector.get_detections(image)
            logging.info(f"YOLOv8s: Detections count: {len(detections)}")
            
            # Initialize Modular Detectors

            from backend.ai_modules.detectors.triple_riding.logic import TripleRidingDetector
            from backend.ai_modules.detectors.helmet.logic import HelmetViolationDetector
            
            tr_detector = TripleRidingDetector(rider_class_id=0, motorcycle_class_id=3)
            # Point to the trained classifier weights
            classifier_path = os.path.join(os.path.dirname(__file__), '..', 'ai_modules', 'detectors', 'helmet', 'helmet_cls.pt')
            actual_path = classifier_path if os.path.exists(classifier_path) else None
            
            helmet_detector = HelmetViolationDetector(person_class_id=0, motorcycle_class_id=3, classifier_path=actual_path)
            
            tr_violations = tr_detector.check_violation(detections)
            h_violations = helmet_detector.check_violation(detections, frame=image)

            
            violations_found = []
            
            # Combine and format results
            for v in tr_violations:
                plate = get_plate(image, v['bbox'])
                violations_found.append({
                    "vehicle_number": plate,
                    "violation": "Triple Riding",
                    "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    "bbox": v['bbox']
                })
                
            for v in h_violations:
                # Use bike_bbox if available for plate reading, otherwise use person bbox (v['bbox'])
                plate_bbox = v.get('bike_bbox', v['bbox'])
                plate = get_plate(image, plate_bbox)
                violations_found.append({
                    "vehicle_number": plate,
                    "violation": "Helmet Violation",
                    "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    "bbox": v['bbox']
                })

            # Check for duplicate violations on the same vehicle to keep results clean
            # (Optional: for now, keeping them all to be safe)

            # Fallback if no specific violation but vehicles detected
            if not violations_found and detections:
                 motorcycles = [d for d in detections if d[5] == 3]
                 for m in motorcycles:
                     plate = get_plate(image, m[:4])
                     violations_found.append({
                        "vehicle_number": plate,
                        "violation": "Vehicle Observation",
                        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        "bbox": m[:4]
                    })

            logging.info(f"Returning {len(violations_found)} violations")
            return jsonify(violations_found)
            
    except Exception as e:
        logging.error(f"Error in upload_image: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

    return jsonify({"error": "Invalid file type"}), 400
            
import supervision as sv
import numpy as np

# Initialize Tracker
tracker = sv.ByteTrack()

@detection_bp.route('/upload-video', methods=['POST'])
def upload_video():
    logging.info("Received request for /upload-video")
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file part"}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400
            
        if not allowed_file(file.filename):
            return jsonify({"error": "File type not allowed"}), 400
            
        filename = secure_filename(file.filename)
        filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
        file.save(filepath)
        logging.info(f"Video saved to {filepath}")
        
        # We will process the video and return a summary of violations
        violations_summary = []
        
        # Initialize Video Generator
        video_info = sv.VideoInfo.from_video_path(video_path=filepath)
        generator = sv.get_video_frames_generator(source_path=filepath)
        
        # Tracking history for specific detectors
        # Format: {tracker_id: [(x, y, timestamp), ...]}
        tracking_history = {}
        
        # Initialize Detectors
        from backend.ai_modules.detectors.speed.logic import SpeedDetector
        from backend.ai_modules.detectors.wrong_side.logic import WrongWayDetector
        from backend.ai_modules.detectors.red_light.logic import RedLightDetector
        
        speed_detector = SpeedDetector(video_info.fps)
        wrong_way_detector = WrongWayDetector()
        red_light_detector = RedLightDetector()
        
        frame_count = 0
        for frame in generator:
            frame_count += 1
            
            # 1. Detection
            results = detector.model(frame, verbose=False, conf=Config.CONFIDENCE_THRESHOLD)[0]
            detections = sv.Detections.from_ultralytics(results)
            
            # 2. Tracking
            tracked_detections = tracker.update_with_detections(detections=detections)
            
            # Update Tracking History
            for tracker_id, bbox in zip(tracked_detections.tracker_id, tracked_detections.xyxy):
                cx, cy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
                if tracker_id not in tracking_history:
                    tracking_history[tracker_id] = []
                tracking_history[tracker_id].append((cx, cy, frame_count))
                
                # Keep history manageable (e.g., last 30 frames)
                if len(tracking_history[tracker_id]) > 30:
                    tracking_history[tracker_id].pop(0)
            
            # 3. Apply Stateful Detectors (Speed, Wrong Way, Red Light)
            if frame_count % 5 == 0: # Check violations every 5th frame to save compute
                speed_violations = speed_detector.check_violation(tracked_detections, tracking_history)
                ww_violations = wrong_way_detector.check_violation(tracked_detections, tracking_history)
                rl_violations = red_light_detector.check_violation(tracked_detections, frame)
                
                # Deduplicate and aggregate violations based on tracker_id to avoid spam
                # (Implementation handles aggregation inside detectors)
                
                for v in speed_violations + ww_violations + rl_violations:
                    # Basic deduplication by type and ID
                    existing = next((x for x in violations_summary if x['tracker_id'] == v['tracker_id'] and x['violation'] == v['type']), None)
                    if not existing:
                        plate = get_plate(frame, v['bbox'])
                        violations_summary.append({
                            "vehicle_number": plate,
                            "violation": v['type'],
                            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                            "bbox": v['bbox'].tolist() if hasattr(v['bbox'], 'tolist') else v['bbox'],
                            "tracker_id": v['tracker_id'],
                            "details": v.get("details", "")
                        })

        logging.info(f"Video Processing Complete. Found {len(violations_summary)} unique violations.")
        return jsonify(violations_summary)
        
    except Exception as e:
        logging.error(f"Error in upload_video: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

    return jsonify({"error": "Invalid file type"}), 400


@detection_bp.route('/violations', methods=['GET'])
def get_violations():
    # This would normally query a database
    return jsonify([
        {
            "vehicle_number": "TN58AB1234",
            "violation": "Triple Riding",
            "timestamp": "2026-03-13 10:30:22"
        }
    ])
