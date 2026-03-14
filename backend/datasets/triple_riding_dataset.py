from roboflow import Roboflow
import os

def download_triple_riding_dataset(api_key="YOUR_API_KEY"):
    """
    Downloads the Triple Riding dataset from Roboflow.
    """
    try:
        rf = Roboflow(api_key=api_key)
        project = rf.workspace("supreeth-b-raj").project("triple-riding-bltnf")
        version = project.version(2)
        dataset = version.download("yolov8")
        print(f"Dataset downloaded to: {dataset.location}")
        return dataset.location
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        return None

if __name__ == "__main__":
    # Replace with actual API key if available
    download_triple_riding_dataset()
