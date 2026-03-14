from ultralytics import YOLO
import argparse
import os

def train_helmet_detection(data_yaml_path, epochs=50, imgsz=640):
    """
    Trains a YOLOv8 model for Helmet Detection.
    Label classes: helmet, no_helmet, person, motorcycle.
    """
    model = YOLO('yolov8n.pt')
    
    results = model.train(
        data=data_yaml_path,
        epochs=epochs,
        imgsz=imgsz,
        name='helmet_detection_model'
    )
    print("Training completed. Model saved in runs/detect/helmet_detection_model")
    return results

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train YOLOv8 for Helmet Detection")
    parser.add_argument("--data", type=str, required=True, help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50)
    args = parser.parse_args()
    
    train_helmet_detection(args.data, args.epochs)
