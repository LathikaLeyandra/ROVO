import threading
from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse
import time
import cv2
import numpy as np
import os

router = APIRouter()

# Global dictionary to keep track of active stream buffers
active_streams = {}

# Try to load YOLOv8 model for live detection
MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "..", "yolov8n.pt"))
if not os.path.exists(MODEL_PATH):
    MODEL_PATH = 'yolov8n.pt'

try:
    from ultralytics import YOLO
    model = YOLO(MODEL_PATH)
    DETECTION_ENABLED = True
except Exception as e:
    print(f"AI Detection disabled for stream: {e}")
    DETECTION_ENABLED = False

class CameraBuffer:
    """Threaded camera buffer with Async Detection for zero-lag streaming."""
    def __init__(self, url):
        self.url = url
        self.cap = cv2.VideoCapture(url)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        
        self.frame = None
        self.ret = False
        self.running = True
        self.latest_results = None
        self.lock = threading.Lock()
        
        print(f"[STREAM] TURBO initialization for {url}")
        
        self.capture_thread = threading.Thread(target=self._capture_update, daemon=True)
        self.detect_thread = threading.Thread(target=self._detection_loop, daemon=True)
        
        self.capture_thread.start()
        self.detect_thread.start()

    def _capture_update(self):
        """Continuously grab the latest frame."""
        fail_count = 0
        while self.running:
            if self.cap.isOpened():
                ret, frame = self.cap.read()
                if ret:
                    with self.lock:
                        self.ret = True
                        self.frame = frame
                    fail_count = 0
                else:
                    fail_count += 1
                    if fail_count > 10:
                        self.cap.release()
                        time.sleep(1)
                        self.cap = cv2.VideoCapture(self.url)
                        fail_count = 0
                    time.sleep(0.01)
            else:
                time.sleep(1)
                self.cap = cv2.VideoCapture(self.url)
                self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

    def _detection_loop(self):
        """Perform AI inference on the latest frame as fast as possible."""
        while self.running:
            try:
                if DETECTION_ENABLED and self.frame is not None:
                    with self.lock:
                        proc_frame = self.frame.copy()
                    
                    # TURBO: 320x240 inference is extremely fast
                    results = model(cv2.resize(proc_frame, (320, 240)), conf=0.3, verbose=False)
                    
                    with self.lock:
                        self.latest_results = results
            except Exception:
                pass
            
            time.sleep(0.01)

    def get_latest_data(self):
        """Returns the latest frame and the latest available detection results."""
        with self.lock:
            if self.ret and self.frame is not None:
                return True, self.frame.copy(), self.latest_results
            return False, None, None

    def stop(self):
        self.running = False
        if self.cap:
            self.cap.release()

def generate_frames(camera_url: str = None):
    buffer = None
    if camera_url:
        if camera_url not in active_streams:
            active_streams[camera_url] = CameraBuffer(camera_url)
        buffer = active_streams[camera_url]

    frame_skip_counter = 0

    while True:
        success, frame, results = False, None, None

        if buffer:
            success, frame, results = buffer.get_latest_data()
        
        if not success:
            frame = np.zeros((360, 640, 3), dtype=np.uint8)
            cv2.putText(frame, "CONNECTING...", (180, 180), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
        else:
            # Yield optimization: Skip every other frame to keep browser buffer empty/fresh
            frame_skip_counter += 1
            if frame_skip_counter % 2 != 0:
                time.sleep(0.001)
                continue

            if results:
                for r in results:
                    frame = r.plot()

        # JPEG Quality 50 to reduce data overhead
        ret, buffer_encoded = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 50])
        frame_bytes = buffer_encoded.tobytes()
        
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
        
        time.sleep(0.001)

@router.get("/video_feed")
def video_feed(url: str = Query(None)):
    return StreamingResponse(generate_frames(url), media_type="multipart/x-mixed-replace; boundary=frame")
