import kagglehub
import os

print("Starting dataset download...")
try:
    path = kagglehub.dataset_download("abhi3022/helmet-detection-person-with-and-without-helmet")
    print(f"SUCCESS: Path to dataset files: {path}")
    
    # List contents to see structure
    print("\nDataset structure:")
    for root, dirs, files in os.walk(path):
        level = root.replace(path, '').count(os.sep)
        indent = ' ' * 4 * (level)
        print(f"{indent}{os.path.basename(root)}/")
        subindent = ' ' * 4 * (level + 1)
        # Limit file listing
        for f in files[:5]:
            print(f"{subindent}{f}")
        if len(files) > 5:
            print(f"{subindent}... ({len(files)-5} more files)")
except Exception as e:
    print(f"ERROR: {str(e)}")
