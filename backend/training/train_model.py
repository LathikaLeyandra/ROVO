from ultralytics import YOLO
import os

# Paths
dataset_path = r"C:\Users\Lathika\helmet_cls"
model_output_path = r"C:\Users\Lathika\helmet_training_runs"

print("Initializing YOLOv8-cls for training...")
# Load a pretrained model
model = YOLO('yolov8n-cls.pt')

# Train the model
print("Starting training (this may take a few minutes)...")
try:
    results = model.train(
        data=dataset_path,
        epochs=15,      # Training for 15 epochs
        imgsz=224,      
        project=model_output_path,
        name="helmet_classifier",
        workers=0,      # Avoid Windows multiprocessing issues
        device='cpu',   # Force CPU for reliability if GPU is unstable
        exist_ok=True
    )
    print("Training complete.")
    print(f"Results saved to: {results.save_dir}")
except Exception as e:
    import traceback
    print(f"Error during training: {str(e)}")
    traceback.print_exc()

