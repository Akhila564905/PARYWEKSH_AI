import os
import cv2
import numpy as np
from config import LICENSE_PLATE_MODEL, LICENSE_PLATE_CONF_THRESHOLD, PLATE_CROPS_DIR

class LicensePlateDetectorYOLOv5:
    """
    YOLOv5 License Plate Detection Engine.
    Dynamically loads `backend/models/license_plate/best.pt`.
    If missing, returns explicit warning without fake predictions.
    """
    def __init__(self, weights_path=LICENSE_PLATE_MODEL):
        self.weights_path = weights_path
        self.model = None
        self.model_status = "NOT_LOADED"
        self.load_model()

    def load_model(self):
        if not os.path.exists(self.weights_path):
            self.model_status = "MODEL_NOT_AVAILABLE"
            print(f"[!] YOLOv5 Warning: Model weight file missing at {self.weights_path}")
            return
            
        try:
            from ultralytics import YOLO
            self.model = YOLO(self.weights_path)
            self.model_status = "LOADED"
            print(f"[+] Custom YOLOv5 license plate model successfully loaded from {self.weights_path}")
        except Exception as e:
            self.model_status = "LOAD_ERROR"
            print(f"[!] Error loading YOLOv5 model: {e}")

    def detect_license_plate(self, image_path_or_mat):
        if isinstance(image_path_or_mat, str):
            if os.path.exists(image_path_or_mat):
                image = cv2.imread(image_path_or_mat)
                img_path = image_path_or_mat
            else:
                return [], "IMAGE_NOT_FOUND"
        else:
            image = image_path_or_mat
            img_path = "frame_input.jpg"

        if image is None:
            return [], "INVALID_IMAGE"

        if self.model_status != "LOADED" or self.model is None:
            # Model unavailable: Return explicit status without generating fake predictions
            return [{
                "bbox": [0, 0, 0, 0],
                "yolo_confidence": 0.0,
                "crop_path": "",
                "annotated_mat": image,
                "model_status": "YOLOv5 LICENSE PLATE MODEL NOT AVAILABLE",
                "warning_msg": "YOLOv5 LICENSE PLATE MODEL NOT AVAILABLE — Please add the trained model weights at: backend/models/license_plate/best.pt"
            }], "MODEL_NOT_AVAILABLE"

        # Execution when custom YOLOv5 model weights exist:
        try:
            results = self.model(image, conf=LICENSE_PLATE_CONF_THRESHOLD)
            detections = []
            annotated = image.copy()

            for r in results:
                for box in r.boxes:
                    xyxy = [int(v) for v in box.xyxy[0].tolist()]
                    conf = float(box.conf[0])
                    x1, y1, x2, y2 = xyxy
                    
                    # Crop license plate region
                    crop = image[max(0, y1):min(image.shape[0], y2), max(0, x1):min(image.shape[1], x2)]
                    crop_filename = f"crop_{os.path.basename(img_path)}"
                    crop_save_path = os.path.join(PLATE_CROPS_DIR, crop_filename)
                    if crop.size > 0:
                        cv2.imwrite(crop_save_path, crop)

                    # Draw yellow bounding box
                    cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 255), 3)
                    cv2.putText(annotated, f"LICENSE PLATE | {conf*100:.1f}%", (x1, y1 - 10),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

                    detections.append({
                        "bbox": [x1, y1, x2, y2],
                        "yolo_confidence": round(conf, 4),
                        "crop_path": crop_save_path,
                        "annotated_mat": annotated,
                        "model_status": "LOADED",
                        "warning_msg": ""
                    })

            if not detections:
                return [{
                    "bbox": [0, 0, 0, 0],
                    "yolo_confidence": 0.0,
                    "crop_path": "",
                    "annotated_mat": image,
                    "model_status": "NO LICENSE PLATE DETECTED IN IMAGE",
                    "warning_msg": "NO LICENSE PLATE DETECTED"
                }], "NO_DETECTION"

            return detections, "SUCCESS"

        except Exception as e:
            print(f"[!] YOLOv5 inference error: {e}")
            return [{
                "bbox": [0, 0, 0, 0],
                "yolo_confidence": 0.0,
                "crop_path": "",
                "annotated_mat": image,
                "model_status": "INFERENCE_ERROR",
                "warning_msg": str(e)
            }], "ERROR"

plate_detector = LicensePlateDetectorYOLOv5()
