import os
import yaml

dataset_path = r"C:\Users\Lathika\.cache\kagglehub\datasets\abhi3022\helmet-detection-person-with-and-without-helmet\versions\1"

print(f"Inspecting {dataset_path}...")

def list_files(startpath):
    for root, dirs, files in os.walk(startpath):
        level = root.replace(startpath, '').count(os.sep)
        indent = ' ' * 4 * (level)
        print(f"{indent}{os.path.basename(root)}/")
        subindent = ' ' * 4 * (level + 1)
        if files:
            for f in files[:3]:
                print(f"{subindent}{f}")
            if len(files) > 3:
                print(f"{subindent}... ({len(files)-3} more)")

list_files(dataset_path)

# Try to find classes
# Usually there is a data.yaml or classes.txt
possible_meta = ["data.yaml", "classes.txt", "notes.txt"]
for meta in possible_meta:
    full_path = os.path.join(dataset_path, meta)
    if os.path.exists(full_path):
        print(f"\nFound metadata: {meta}")
        with open(full_path, 'r') as f:
            print(f.read())
