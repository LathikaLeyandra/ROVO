class TripleRidingDetector:
    def __init__(self, rider_class_id=0, motorcycle_class_id=3):
        """
        Logic to detect triple riding violations.
        Classes (COCO Defaults): 0: person, 3: motorcycle
        """
        self.rider_cls = rider_class_id
        self.motorcycle_cls = motorcycle_class_id

    def check_violation(self, detections):
        """
        If a motorcycle has more than 2 riders, it's a violation.
        """
        import logging
        violations = []
        riders = [d for d in detections if d[5] == self.rider_cls]
        motorcycles = [d for d in detections if d[5] == self.motorcycle_cls]

        logging.info(f"TripleRiding: Processing {len(riders)} riders and {len(motorcycles)} motorcycles")

        for m in motorcycles:
            m_bbox = m[:4]
            rider_count = 0
            for r in riders:
                r_bbox = r[:4]
                # Heuristic: Rider is "on" the bike if X-overlap > 30% of rider width 
                # and rider's bottom is within the upper 70% of the bike's vertical span
                if self._is_rider_on_bike(r_bbox, m_bbox):
                    rider_count += 1
            
            logging.info(f"TripleRiding: Motorcycle at {m_bbox} has {rider_count} riders")
            if rider_count > 2:
                violations.append({
                    "type": "Triple Riding",
                    "bbox": m_bbox,
                    "rider_count": rider_count
                })
        return violations

    def _is_rider_on_bike(self, r_bbox, m_bbox):
        rx1, ry1, rx2, ry2 = r_bbox
        mx1, my1, mx2, my2 = m_bbox
        bike_h = my2 - my1
        import logging
        
        # Horizontal overlap
        overlap_x1 = max(rx1, mx1)
        overlap_x2 = min(rx2, mx2)
        overlap_width = max(0, overlap_x2 - overlap_x1)
        
        rider_width = rx2 - rx1
        if overlap_width < 0.2 * rider_width:
            # logging.debug(f"Rider at {r_bbox} rejected: low horizontal overlap ({overlap_width:.1f} < 0.2*{rider_width:.1f})")
            return False
            
        # Vertical check: Rider's bottom (ry2) should be roughly within the bike's span
        # Allow ry2 to be anywhere from a bit above bike seat to the ground (my2)
        # Some YOLOs detect persons with feet, some just torso. 
        # A good check is if the rider's vertical center overlaps with the bike's top half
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

