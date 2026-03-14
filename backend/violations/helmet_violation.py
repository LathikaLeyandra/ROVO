class HelmetViolationDetector:
    def __init__(self, helmet_class_id=0, person_class_id=1, motorcycle_class_id=2, no_helmet_class_id=3):
        """
        Logic to detect helmet violations.
        Classes (example IDs): 0: helmet, 1: person, 2: motorcycle, 3: no_helmet
        """
        self.helmet_cls = helmet_class_id
        self.person_cls = person_class_id
        self.motorcycle_cls = motorcycle_class_id
        self.no_helmet_cls = no_helmet_class_id

    def check_violation(self, detections):
        """
        Check if a motorcycle rider is without a helmet.
        A simple logic: if a rider (person) is on a motorcycle and 'no_helmet' is detected for them.
        In a real scenario, this involves spatial relationship checking (IOU).
        """
        violations = []
        persons = [d for d in detections if d[5] == self.person_cls]
        motorcycles = [d for d in detections if d[5] == self.motorcycle_cls]
        no_helmets = [d for d in detections if d[5] == self.no_helmet_cls]

        for p in persons:
            # Check if person is near/on motorcycle
            on_bike = False
            for m in motorcycles:
                if self._calculate_iou(p[:4], m[:4]) > 0.1: # simple overlap check
                    on_bike = True
                    break
            
            if on_bike:
                # Check if this person has 'no_helmet'
                for nh in no_helmets:
                    if self._calculate_iou(p[:4], nh[:4]) > 0.3:
                        violations.append({
                            "type": "Helmet Violation",
                            "bbox": p[:4],
                            "confidence": nh[4]
                        })
                        break
        return violations

    def _calculate_iou(self, boxA, boxB):
        # Intersection over Union helper
        xA = max(boxA[0], boxB[0])
        yA = max(boxA[1], boxB[1])
        xB = min(boxA[2], boxB[2])
        yB = min(boxA[3], boxB[3])
        interArea = max(0, xB - xA + 1) * max(0, yB - yA + 1)
        boxAArea = (boxA[2] - boxA[0] + 1) * (boxA[3] - boxA[1] + 1)
        boxBArea = (boxB[2] - boxB[0] + 1) * (boxB[3] - boxB[1] + 1)
        iou = interArea / float(boxAArea + boxBArea - interArea)
        return iou
