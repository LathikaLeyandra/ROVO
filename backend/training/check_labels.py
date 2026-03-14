from ultralytics import YOLO

model_path = r"d:\ROVO AI\backend\ai_modules\detectors\helmet\helmet_cls.pt"
print(f"Loading model {model_path}...")
model = YOLO(model_path)

print("Model class names:")
print(model.names)

test_image = r"C:\Users\Lathika\.cache\kagglehub\datasets\abhi3022\helmet-detection-person-with-and-without-helmet\versions\1\file\file\BikesHelmets0.png"
print(f"Testing on {test_image}...")
results = model(test_image)

print(f"Top 1 class index: {results[0].probs.top1}")
print(f"Top 1 class name: {results[0].names[results[0].probs.top1]}")
print(f"Confidence: {results[0].probs.top1conf}")
