import cv2
import tempfile
import os
import json

from ultralytics import YOLO

try:
    from inference_sdk import InferenceHTTPClient, InferenceConfiguration
    HAS_INFERENCE_SDK = True
except ImportError:
    HAS_INFERENCE_SDK = False
    InferenceHTTPClient = None
    InferenceConfiguration = None


# ============================================================
# ECOGUARD AI - OBJECT DETECTOR
# ============================================================
#
# PERSON DETECTION
# ----------------
# Uses local YOLOv8n model.
#
# Person = GREEN
#
#
# WASTE DETECTION
# ---------------
# Uses Roboflow waste detection model.
#
# Model:
# waste-detection-ctmyy/9
#
# Every prediction from this model is treated as WASTE/TRASH.
#
# Waste = RED
#
# ============================================================


# ============================================================
# ROBOFLOW API CONFIGURATION
# ============================================================

ROBOFLOW_API_KEY = "x811l6pRvbZOjHwREPL2"
MODEL_ID = "waste-detection-ctmyy/9"


# ============================================================
# LOCAL PERSON DETECTOR
# ============================================================

print("[YOLO] Loading local YOLOv8n model...")

try:
    person_model = YOLO("yolov8n.pt")
    print("[YOLO] YOLOv8n loaded successfully.")
except Exception as e:
    print("[YOLO ERROR] Could not load yolov8n.pt")
    print(type(e).__name__, str(e))
    person_model = None


# ============================================================
# ROBOFLOW CLIENT
# ============================================================

client = None
if HAS_INFERENCE_SDK:
    try:
        client = InferenceHTTPClient(
            api_url="https://serverless.roboflow.com",
            api_key=ROBOFLOW_API_KEY
        ).configure(
            InferenceConfiguration(
                api_key_transport="header",
                confidence_threshold=0.60
            )
        )
    except Exception as err:
        print(f"[ROBOFLOW] Client setup warning: {err}")
        client = None
else:
    print("[ROBOFLOW] inference_sdk not installed. Live Roboflow cloud API disabled (local trained YOLO weights active).")


# ============================================================
# EXTRACT ROBOFLOW PREDICTIONS
# ============================================================

def extract_predictions(result):
    """
    Extract prediction dictionaries from a Roboflow response.
    """

    if isinstance(result, dict):

        predictions = result.get("predictions")

        if isinstance(predictions, list):
            return predictions

        for value in result.values():

            found = extract_predictions(value)

            if found is not None:
                return found


    elif isinstance(result, list):

        if result and all(
            isinstance(item, dict)
            for item in result
        ):

            if any(
                "class" in item and "confidence" in item
                for item in result
            ):

                return result


        for item in result:

            found = extract_predictions(item)

            if found is not None:
                return found


    return None


# ============================================================
# PROCESS ONE LIVE WEBCAM FRAME
# ============================================================

def process_live_frame(frame_bgr):

    """
    Process one webcam frame.

    Detection pipeline:

        Webcam Frame
              |
              +----------------------+
              |                      |
              v                      v
        YOLOv8n PERSON        Roboflow WASTE
              |                      |
              v                      v
        GREEN BOX              RED BOX
              |                      |
              +----------+-----------+
                         |
                         v
                   EcoGuard detections

    Returns:
        {
            "detections": [...],
            "annotated_frame": frame
        }
    """

    tmp_path = None

    try:

        # ====================================================
        # BASIC FRAME CHECK
        # ====================================================

        if frame_bgr is None:

            print("[Detector ERROR] Received empty frame.")

            return {
                "detections": [],
                "annotated_frame": frame_bgr
            }


        annotated = frame_bgr.copy()

        detections = []


        # ====================================================
        # 1. PERSON DETECTION USING LOCAL YOLOv8n
        # ====================================================

        print("[YOLO] Detecting persons...")

        if person_model is not None:

            try:

                results = person_model.predict(
                    source=frame_bgr,
                    conf=0.25,
                    classes=[0],       # COCO class 0 = person
                    verbose=False
                )


                for result in results:

                    if result.boxes is None:
                        continue


                    for box in result.boxes:

                        try:

                            # Bounding box
                            xyxy = box.xyxy[0].cpu().numpy()

                            x1 = int(xyxy[0])
                            y1 = int(xyxy[1])
                            x2 = int(xyxy[2])
                            y2 = int(xyxy[3])


                            # Confidence
                            conf = float(
                                box.conf[0].cpu().numpy()
                            )


                            # Center + width/height
                            x = (x1 + x2) / 2
                            y = (y1 + y2) / 2

                            w = x2 - x1
                            h = y2 - y1


                            # -----------------------------
                            # GREEN PERSON BOX
                            # -----------------------------

                            color = (0, 255, 0)

                            label = f"Person {conf:.2f}"


                            cv2.rectangle(
                                annotated,
                                (x1, y1),
                                (x2, y2),
                                color,
                                3
                            )


                            cv2.putText(
                                annotated,
                                label,
                                (
                                    x1,
                                    max(25, y1 - 10)
                                ),
                                cv2.FONT_HERSHEY_SIMPLEX,
                                0.7,
                                color,
                                2
                            )


                            # -----------------------------
                            # SAVE PERSON DETECTION
                            # -----------------------------

                            detections.append({

                                "class": "person",

                                "confidence": conf,

                                "x": x,

                                "y": y,

                                "width": w,

                                "height": h,

                                "centroid": (x, y)

                            })


                        except Exception as person_box_error:

                            print(
                                "[YOLO] Person box error:",
                                person_box_error
                            )


            except Exception as yolo_error:

                print(
                    "[YOLO ERROR]",
                    type(yolo_error).__name__,
                    str(yolo_error)
                )


        person_count = sum(
            1
            for d in detections
            if d["class"] == "person"
        )


        print(
            f"[YOLO] PERSON = {person_count}"
        )


        # ====================================================
        # 2. SAVE FRAME FOR ROBOFLOW
        # ====================================================

        temp_file = tempfile.NamedTemporaryFile(
            suffix=".jpg",
            delete=False
        )

        tmp_path = temp_file.name

        temp_file.close()


        if not cv2.imwrite(
            tmp_path,
            frame_bgr
        ):

            print(
                "[Roboflow ERROR] Could not save webcam frame."
            )

            return {
                "detections": detections,
                "annotated_frame": annotated
            }


        # ====================================================
        # 3. ROBOFLOW WASTE DETECTION
        # ====================================================

        print(
            f"[Roboflow] Sending frame to: {MODEL_ID}"
        )


        result = client.infer(
            tmp_path,
            model_id=MODEL_ID
        )


        # ====================================================
        # DEBUG ROBOFLOW RESPONSE
        # ====================================================

        print(
            "\n================ ROBOFLOW RESPONSE ================"
        )


        try:

            print(
                json.dumps(
                    result,
                    indent=2,
                    default=str
                )
            )

        except Exception:

            print(result)


        print(
            "====================================================\n"
        )


        # ====================================================
        # 4. EXTRACT WASTE PREDICTIONS
        # ====================================================

        predictions = extract_predictions(result)


        if predictions is None:
            predictions = []


        print(
            f"[Roboflow] Waste predictions found: "
            f"{len(predictions)}"
        )


        # ====================================================
        # 5. DRAW WASTE DETECTIONS
        # ====================================================

        for det in predictions:

            if not isinstance(det, dict):
                continue


            # ------------------------------------------------
            # CLASS NAME
            # ------------------------------------------------

            raw_class = str(
                det.get(
                    "class",
                    "waste"
                )
            ).strip().lower()


            # ------------------------------------------------
            # CONFIDENCE
            # ------------------------------------------------

            try:

                conf = float(
                    det.get(
                        "confidence",
                        0
                    )
                )

            except Exception:

                conf = 0.0


            # ------------------------------------------------
            # BOUNDING BOX CHECK
            # ------------------------------------------------

            required_keys = [
                "x",
                "y",
                "width",
                "height"
            ]


            if not all(
                key in det
                for key in required_keys
            ):

                print(
                    "[Roboflow] Detection missing "
                    "bounding box:",
                    det
                )

                continue


            # ------------------------------------------------
            # BOUNDING BOX VALUES
            # ------------------------------------------------

            try:

                x = float(det["x"])

                y = float(det["y"])

                w = float(det["width"])

                h = float(det["height"])

            except Exception:

                continue


            # ------------------------------------------------
            # CONVERT CENTER BOX TO CORNERS
            # ------------------------------------------------

            x1 = max(
                0,
                int(x - w / 2)
            )

            y1 = max(
                0,
                int(y - h / 2)
            )


            x2 = min(
                frame_bgr.shape[1] - 1,
                int(x + w / 2)
            )


            y2 = min(
                frame_bgr.shape[0] - 1,
                int(y + h / 2)
            )


            # ------------------------------------------------
            # ALL ROBOfLOW PREDICTIONS = WASTE
            # ------------------------------------------------
            #
            # The selected Roboflow model is a waste detector.
            #
            # Therefore:
            #
            # plastic bottle -> trash
            # garbage bag    -> trash
            # paper bag      -> trash
            # food waste     -> trash
            # glass bottle   -> trash
            # etc.
            #
            # This keeps the existing EcoGuard engine compatible.
            # ------------------------------------------------

            cls = "trash"


            # ------------------------------------------------
            # RED WASTE BOX
            # ------------------------------------------------

            color = (0, 0, 255)

            # Show actual waste class on screen
            label = f"{raw_class} {conf:.2f}"


            cv2.rectangle(
                annotated,
                (x1, y1),
                (x2, y2),
                color,
                3
            )


            cv2.putText(
                annotated,
                label,
                (
                    x1,
                    max(
                        25,
                        y1 - 10
                    )
                ),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                color,
                2
            )


            # ------------------------------------------------
            # SAVE WASTE DETECTION
            # ------------------------------------------------

            detections.append({

    "class": "trash",

    "confidence": conf,

    "x": x,

    "y": y,

    "width": w,

    "height": h,

    "centroid": (x, y),

    "original_class": raw_class

})


        # ====================================================
        # 6. FINAL COUNTS
        # ====================================================

        person_count = sum(
            1
            for d in detections
            if d["class"] == "person"
        )


        trash_count = sum(
            1
            for d in detections
            if d["class"] == "trash"
        )


        print(
            f"[EcoGuard] PERSON = {person_count}"
        )


        print(
            f"[EcoGuard] GARBAGE = {trash_count}"
        )


        print(
            f"[EcoGuard] TOTAL OBJECTS = {len(detections)}"
        )


        # ====================================================
        # 7. RETURN RESULT
        # ====================================================

        return {

            "detections": detections,

            "annotated_frame": annotated

        }


    # ========================================================
    # ERROR HANDLING
    # ========================================================

    except Exception as e:

        print(
            "\n!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"
        )

        print(
            "[EcoGuard DETECTOR ERROR]",
            type(e).__name__,
            str(e)
        )

        print(
            "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n"
        )


        return {

            "detections": [],

            "annotated_frame": frame_bgr.copy()

        }


    # ========================================================
    # DELETE TEMPORARY FILE
    # ========================================================

    finally:

        if (
            tmp_path
            and os.path.exists(tmp_path)
        ):

            try:

                os.remove(tmp_path)

            except Exception:

                pass















# ============================================================
# LOCAL YOLOv8 TRAINED MODEL (best.pt) FOR UPLOADED EVIDENCE
# ============================================================

print("[YOLO] Loading trained YOLOv8 model...")

try:
    # Absolute path (safe and guaranteed to work)
    trained_model = YOLO("C:/ILLEGAL_DUMPING_MAJOR_PROJECT_TEAM2/ecoguard_major_project/dataset/runs/detect/train-5/weights/best.pt")

    # OR: Relative path (portable if you move project)
    # BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    # MODEL_PATH = os.path.join(BASE_DIR, "..", "dataset", "runs", "detect", "train-5", "weights", "best.pt")
    # trained_model = YOLO(MODEL_PATH)

    print("[YOLO] Trained YOLOv8 model loaded successfully.")
except Exception as e:
    print("[YOLO ERROR] Could not load best.pt")
    print(type(e).__name__, str(e))
    trained_model = None


def process_uploaded_image(image_path):
    """
    Process an uploaded evidence image using trained YOLOv8.
    Detects garbage, vehicle, license_plate, person.
    """
    detections = []
    annotated = cv2.imread(image_path) if isinstance(image_path, str) else image_path.copy()

    if trained_model is not None and annotated is not None:
        results = trained_model.predict(source=image_path if isinstance(image_path, str) else annotated, conf=0.25, verbose=False)

        for result in results:
            if result.boxes is None:
                continue

            for box in result.boxes:
                xyxy = box.xyxy[0].cpu().numpy()
                x1, y1, x2, y2 = map(int, xyxy)
                conf = float(box.conf[0].cpu().numpy())
                cls_id = int(box.cls[0].cpu().numpy())
                cls_name = trained_model.names.get(cls_id, str(cls_id))

                color = (0, 0, 255) if cls_name == "garbage" else ((0, 255, 0) if cls_name == "person" else (255, 165, 0))
                label = f"{cls_name} {conf:.2f}"

                cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 3)
                cv2.putText(annotated, label, (x1, max(25, y1 - 10)),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, color, 2)

                detections.append({
                    "class": cls_name,
                    "confidence": conf,
                    "bbox": [x1, y1, x2, y2],
                    "centroid": ((x1 + x2) / 2.0, (y1 + y2) / 2.0)
                })

    return {"detections": detections, "annotated_frame": annotated}


class EcoGuardObjectDetector:
    def __init__(self):
        self.trained_model = trained_model

    def detect_objects(self, image_or_path):
        res = process_uploaded_image(image_or_path)
        return res.get("detections", [])

    def process_live_frame(self, frame_bgr):
        res = process_live_frame(frame_bgr)
        dets = res.get("detections", [])
        person_dets = [d for d in dets if d.get("class") == "person"]
        waste_dets = [d for d in dets if d.get("class") in ["garbage", "waste", "trash", "paper", "plastic"]]
        return {
            "detections": dets,
            "person_detections": person_dets,
            "waste_detections": waste_dets,
            "annotated_frame": res.get("annotated_frame", frame_bgr)
        }

# Export object_detector singleton
object_detector = EcoGuardObjectDetector()

