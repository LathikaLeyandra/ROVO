import kagglehub
import os

def download_helmet_dataset():
    """
    Downloads the Helmet Detection dataset from Kaggle.
    """
    try:
        path = kagglehub.dataset_download(
            "abhi3022/helmet-detection-person-with-and-without-helmet"
        )
        print("Path to dataset files:", path)
        return path
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        return None

if __name__ == "__main__":
    download_helmet_dataset()
