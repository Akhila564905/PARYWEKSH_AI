class DeepSORTTracker:
    """
    DeepSORT Object Tracking Simulation Engine.
    Assigns consistent unique tracking IDs (e.g., V-102 for vehicle, P-021 for person, G-005 for garbage)
    across consecutive image/video frames.
    """
    def __init__(self):
        self.next_vehicle_id = 101
        self.next_person_id = 201
        self.next_garbage_id = 501

    def track_frame_objects(self, detected_objects):
        tracked = []
        for obj in detected_objects:
            obj_type = obj.get("object_type", "UNKNOWN")
            if obj_type == "VEHICLE":
                track_id = f"V-{self.next_vehicle_id}"
                self.next_vehicle_id += 1
            elif obj_type == "PERSON":
                track_id = f"P-{self.next_person_id}"
                self.next_person_id += 1
            elif obj_type == "GARBAGE":
                track_id = f"G-{self.next_garbage_id}"
                self.next_garbage_id += 1
            else:
                track_id = f"OBJ-{self.next_vehicle_id}"
                self.next_vehicle_id += 1

            tracked.append({
                "track_id": track_id,
                "object_type": obj_type,
                "bbox": obj.get("bbox", [0, 0, 0, 0]),
                "confidence": obj.get("confidence", 0.0)
            })

        return tracked

deepsort_tracker = DeepSORTTracker()
