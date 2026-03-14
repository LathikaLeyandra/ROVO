import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'traffic-violation-secret'
    UPLOAD_FOLDER = os.path.join(os.getcwd(), 'backend', 'data', 'input_videos')
    OUTPUT_FOLDER = os.path.join(os.getcwd(), 'backend', 'data', 'output_results')
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'mp4', 'avi', 'webp', 'avif'}
    
    # Model Paths
    YOLO_MODEL_PATH = 'yolov8s.pt'  # Path to trained model weights (Upgraded to Small for better accuracy)
    
    # Thresholds
    SPEED_LIMIT = 60.0  # km/h
    CONFIDENCE_THRESHOLD = 0.4  # Lowered for better recall in complex scenes
