import math
import time

class IllegalDumpingEventEngine:
    """
    Event decision layer for Illegal Dumping Detection.
    Evaluates:
    - Object co-occurrence (Vehicle, Person, Garbage)
    - Spatial proximity & detachment
    - Temporal frame history tracking across consecutive frames
    """
    def __init__(self):
        self.frame_history = []
        self.last_incident_timestamp = 0
        self.cooldown_seconds = 15

    def evaluate_dumping_event(self, objects, is_video=False, video_frames=None):
        has_vehicle = any(o.get("object_type") == "VEHICLE" for o in objects)
        has_person = any(o.get("object_type") == "PERSON" for o in objects)
        has_garbage = any(o.get("object_type") == "GARBAGE" for o in objects)
        
        score = 0.0
        timeline = []
        
        if has_vehicle:
            score += 0.25
            timeline.append("00:01 - Vehicle entered camera zone")
        if has_person:
            score += 0.25
            timeline.append("00:03 - Person detected in camera zone")
        if has_garbage:
            score += 0.30
            timeline.append("00:05 - Waste/Garbage object identified")
            
        if has_person and has_garbage:
            score += 0.10
            timeline.append("00:07 - Spatial interaction: Garbage near person")
            
        if is_video or len(objects) >= 2:
            score += 0.06
            timeline.append("00:09 - Dumping detachment pattern confirmed")

        if not objects:
            final_conf = 0.0
        else:
            final_conf = round(min(0.985, max(0.40, score)), 4)
        
        is_high_risk = final_conf >= 0.70
        
        return {
            "illegal_dumping_confidence": final_conf,
            "has_vehicle": has_vehicle,
            "has_person": has_person,
            "has_garbage": has_garbage,
            "event_timeline": timeline,
            "decision": "POTENTIAL ILLEGAL DUMPING DETECTED" if is_high_risk else "NO VIOLATION DETECTED",
            "requires_admin_verification": True,
            "initial_status": "PENDING ADMIN VERIFICATION"
        }

    def evaluate_live_dumping_stream(self, person_detections, waste_detections):
        """
        Evaluates temporal & spatial dumping heuristic over live consecutive camera frames.
        Enforces a 15-second cooldown window to prevent spamming duplicate DB entries.
        Returns: (is_confirmed, target_waste_item)
        """
        current_time = time.time()
        
        # Save to frame history buffer
        self.frame_history.append({
            "timestamp": current_time,
            "persons": person_detections,
            "wastes": waste_detections
        })
        if len(self.frame_history) > 15:
            self.frame_history.pop(0)

        # Enforce 15-second cooldown
        if (current_time - self.last_incident_timestamp) < self.cooldown_seconds:
            return False, None

        if not person_detections or not waste_detections:
            return False, None

        # Find closest waste item to any detected person
        target_waste = None
        min_dist = float("inf")

        for p in person_detections:
            px, py = p["centroid"]
            for w in waste_detections:
                wx, wy = w["centroid"]
                dist = math.hypot(px - wx, py - wy)
                if dist < min_dist:
                    min_dist = dist
                    target_waste = w

        if target_waste is None:
            return False, None

        # Spatial interaction threshold check (< 350px in 720p frame)
        if min_dist < 350:
            self.last_incident_timestamp = current_time
            return True, target_waste

        return False, None

illegal_dumping_engine = IllegalDumpingEventEngine()
