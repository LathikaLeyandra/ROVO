import os
import pandas as pd
import shutil
from sklearn.model_selection import train_test_split

# Paths
csv_path = r"C:\Users\Lathika\.cache\kagglehub\datasets\abhi3022\helmet-detection-person-with-and-without-helmet\versions\1\data.csv"
img_dir = r"C:\Users\Lathika\.cache\kagglehub\datasets\abhi3022\helmet-detection-person-with-and-without-helmet\versions\1\file\file"
output_dir = r"C:\Users\Lathika\helmet_cls"

# Read CSV
df = pd.read_csv(csv_path)

# Split data
train_df, val_df = train_test_split(df, test_size=0.2, random_state=42)

def move_files(subset_df, subset_name):
    for _, row in subset_df.iterrows():
        img_name = f"{row['Image']}.png"
        label = str(row['label'])
        src = os.path.join(img_dir, img_name)
        dst_dir = os.path.join(output_dir, subset_name, label)
        
        if os.path.exists(src):
            shutil.copy(src, os.path.join(dst_dir, img_name))
        else:
            print(f"Warning: {src} not found")

print("Moving files for train...")
move_files(train_df, "train")
print("Moving files for val...")
move_files(val_df, "val")
print("Done organizing dataset.")
