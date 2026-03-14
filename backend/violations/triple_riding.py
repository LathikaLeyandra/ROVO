class TripleRidingDetector:
    def __init__(self, rider_class_id=1, motorcycle_class_id=2):
        """
        Logic to detect triple riding violations.
        Classes: 1: rider/person, 2: motorcycle
        """
        self.rider_cls = rider_class_id
        self.motorcycle_cls = motorcycle_class_id

    def check_violation(self, detections):
        """
        If a motorcycle has more than 2 riders, it's a violation.
        """
        violations = []
        riders = [d for d in detections if d[5] == self.rider_cls]
        motorcycles = [d for d in detections if d[5] == self.motorcycle_cls]

        for m in motorcycles:
            m_bbox = m[:4]
            rider_count = 0
            for r in riders:
                if self._calculate_iou(r[:4], m_bbox) > 0.1:
                    rider_count += 1
            
            if rider_count > 2:
                violations.append({
                    "type": "Triple Riding",
                    "bbox": m_bbox,
                    "rider_count": rider_count
                })
        return violations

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
