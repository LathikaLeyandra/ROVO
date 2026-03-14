import cv2
import os

class VideoProcessor:
    def __init__(self, output_dir='backend/data/output_results'):
        """
        Utility for processing videos frame by frame.
        """
        self.output_dir = output_dir
        if not os.path.exists(output_dir):
            os.makedirs(output_dir)

    def process_video(self, video_path, callback):
        """
        Opens a video and applies a callback function to each frame.
        """
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Error: Could not open video {video_path}")
            return

        frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = int(cap.get(cv2.CAP_PROP_FPS))
        
        output_path = os.path.join(self.output_dir, "processed_" + os.path.basename(video_path))
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (frame_width, frame_height))

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            
            # Application logic via callback
            processed_frame = callback(frame)
            
            out.write(processed_frame)

        cap.release()
        out.release()
        print(f"Video processing finished. Output saved to {output_path}")
        return output_path
