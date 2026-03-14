from ultralytics import YOLO
import argparse
import os

def train_triple_riding(data_yaml_path, epochs=50, imgsz=640):
    """
    Trains a YOLOv8 model for Triple Riding detection.
    Label classes: motorcycle, rider.
    """
    model = YOLO('yolov8n.pt')  # load a pretrained model (recommended for training)
    
    # Train the model
    results = model.train(
        data=data_yaml_path,
        epochs=epochs,
        imgsz=imgsz,
        name='triple_riding_model'
    )
    print("Training completed. Model saved in runs/detect/triple_riding_model")
    return results

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train YOLOv8 for Triple Riding Detection")
    parser.add_argument("--data", type=str, required=True, help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50)
    args = parser.parse_args()
    
    train_triple_riding(args.data, args.epochs)
