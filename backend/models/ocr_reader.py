import easyocr

class OCRReader:
    def __init__(self, languages=['en']):
        """
        Initialize the EasyOCR reader.
        """
        self.reader = easyocr.Reader(languages)

    def read_text(self, image):
        """
        Read text from an image (usually a cropped license plate).
        Returns the detected text.
        """
        results = self.reader.readtext(image)
        if not results:
            return ""
        
        # Concatenate all detected text snippets
        detected_text = " ".join([res[1] for res in results])
        return detected_text.strip()

    def read_license_plate(self, image):
        """
        Specific method for license plate reading, can include custom preprocessing.
        """
        # Could add grayscale, thresholding, etc. here if needed
        return self.read_text(image)
