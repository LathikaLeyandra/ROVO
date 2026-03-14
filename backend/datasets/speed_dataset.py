import kagglehub
import os

def download_speed_dataset():
    """
    Downloads the Speed Detection/Highway Vehicle dataset from Kaggle.
    """
    try:
        path = kagglehub.dataset_download(
            "rahuljangir78/highway-vehicle-detection-and-speed-analysis-dataset"
        )
        print("Path to dataset files:", path)
        return path
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        return None

if __name__ == "__main__":
    download_speed_dataset()
