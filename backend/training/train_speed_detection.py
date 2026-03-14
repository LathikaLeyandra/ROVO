from ultralytics import YOLO
import argparse
import os

def train_speed_detection(data_yaml_path, epochs=50, imgsz=640):
    """
    Trains a YOLOv8 model for Vehicle Detection (used for Speed Analysis).
    """
    model = YOLO('yolov8n.pt')
    
    results = model.train(
        data=data_yaml_path,
        epochs=epochs,
        imgsz=imgsz,
        name='speed_detection_model'
    )
    print("Training completed. Model saved in runs/detect/speed_detection_model")
    return results

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train YOLOv8 for Speed Detection (Vehicle Detection)")
    parser.add_argument("--data", type=str, required=True, help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50)
    args = parser.parse_args()
    
    train_speed_detection(args.data, args.epochs)
