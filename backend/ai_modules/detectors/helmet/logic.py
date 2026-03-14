class HelmetViolationDetector:
    def __init__(self, person_class_id=0, motorcycle_class_id=3, classifier_path=None):
        """
        Logic to detect helmet violations.
        classifier_path: Path to the trained YOLOv8-cls model.
        """
        self.person_cls = person_class_id
        self.motorcycle_cls = motorcycle_class_id
        self.classifier = None
        if classifier_path:
            from ultralytics import YOLO
            self.classifier = YOLO(classifier_path)

    def check_violation(self, detections, frame=None):
        """
        If a person is on a bike, use the classifier to check for a helmet.
        """
        import logging
        violations = []
        persons = [d for d in detections if d[5] == self.person_cls]
        motorcycles = [d for d in detections if d[5] == self.motorcycle_cls]
        
        logging.info(f"HelmetDetector: Processing {len(persons)} persons and {len(motorcycles)} motorcycles")

        for p in persons:
            p_bbox = p[:4]
            associated_bike = None
            for m in motorcycles:
                if self._is_rider_on_bike(p_bbox, m[:4]):
                    associated_bike = m[:4]
                    break
            
            if associated_bike is not None and self.classifier and frame is not None:
                # Crop person area and classify
                x1, y1, x2, y2 = map(int, p_bbox)
                h, w, _ = frame.shape
                # Ensure crop is within bounds
                crop = frame[max(0, y1):min(h, y2), max(0, x1):min(w, x2)]
                if crop.size > 0:
                    results = self.classifier(crop, verbose=False)
                    # result[0].probs.top1 is the class index with highest probability
                    # 0: No Helmet, 1: Helmet (assuming based on data order)
                    top_class = int(results[0].probs.top1)
                    confidence = float(results[0].probs.top1conf)
                    
                    logging.info(f"HelmetDetector: Person at {p_bbox} classified as {top_class} with confidence {confidence:.2f}")

                    if top_class == 0:
                        violations.append({
                            "type": "Helmet Violation",
                            "bbox": p_bbox,
                            "bike_bbox": associated_bike, # Store bike bbox for plate reading
                            "confidence": confidence
                        })
        return violations

    def _is_rider_on_bike(self, r_bbox, m_bbox):
        rx1, ry1, rx2, ry2 = r_bbox
        mx1, my1, mx2, my2 = m_bbox
        bike_h = my2 - my1
        
        # Horizontal overlap
        overlap_x1 = max(rx1, mx1)
        overlap_x2 = min(rx2, mx2)
        overlap_width = max(0, overlap_x2 - overlap_x1)
        
        rider_width = rx2 - rx1
        if overlap_width < 0.2 * rider_width:
            return False
            
        # Vertical check: Rider's bottom (ry2) should be reasonably close to the bike
        r_center_y = (ry1 + ry2) / 2
        if r_center_y > (my1 - 0.5 * bike_h) and r_center_y < my2:
            return True
            
        # Fallback: Is the rider's bottom below the bike's top?
        if ry2 > my1 and ry1 < my2:
            return True
            
        return self._calculate_iou(r_bbox, m_bbox) > 0.05



    def _calculate_iou(self, boxA, boxB):
        xA = max(boxA[0], boxB[0])
        yA = max(boxA[1], boxB[1])
        xB = min(boxA[2], boxB[2])
        yB = min(boxA[3], boxB[3])
        interArea = max(0, xB - xA + 1) * max(0, yB - yA + 1)
        boxAArea = (boxA[2] - boxA[0] + 1) * (boxA[3] - boxA[1] + 1)
        boxBArea = (boxB[2] - boxB[0] + 1) * (boxB[3] - boxB[1] + 1)
        iou = interArea / float(boxAArea + boxBArea - interArea)
        return iou

