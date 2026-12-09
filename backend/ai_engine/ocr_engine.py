import os
import cv2
import re
import numpy as np

class LicensePlateOCREngine:
    """
    License Plate OCR Engine using EasyOCR & Image Preprocessing.
    Preprocesses plate crop (contrast enhancement, bilateral filtering, thresholding)
    and extracts text safely.
    """
    def __init__(self):
        self.reader = None
        self.ocr_status = "NOT_INITIALIZED"
        self.init_easyocr()

    def init_easyocr(self):
        try:
            import easyocr
            self.reader = easyocr.Reader(['en'], gpu=False)
            self.ocr_status = "LOADED"
            print("[+] EasyOCR initialized successfully.")
        except Exception as e:
            self.reader = None
            self.ocr_status = "UNAVAILABLE"
            print(f"[!] EasyOCR Initialization Note: {e}")
            print("[!] OCR status set to UNAVAILABLE — Backend starting safely.")

    def preprocess_plate_image(self, crop_mat):
        if crop_mat is None or crop_mat.size == 0:
            return None
            
        gray = cv2.cvtColor(crop_mat, cv2.COLOR_BGR2GRAY)
        gray = cv2.bilateralFilter(gray, 11, 17, 17)
        thresh = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                      cv2.THRESH_BINARY, 11, 2)
        return thresh

    def format_indian_plate(self, raw_text):
        cleaned = re.sub(r'[^A-Z0-9]', '', raw_text.upper())
        match = re.search(r'([A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4})', cleaned)
        if match:
            return match.group(1)
        return cleaned

    def read_plate(self, crop_path_or_mat):
        if isinstance(crop_path_or_mat, str):
            if os.path.exists(crop_path_or_mat):
                crop_mat = cv2.imread(crop_path_or_mat)
            else:
                crop_mat = None
        else:
            crop_mat = crop_path_or_mat

        if crop_mat is None or crop_mat.size == 0:
            return {
                "plate_text": "MANUAL VERIFICATION REQUIRED",
                "plate_number": "MANUAL VERIFICATION REQUIRED",
                "ocr_confidence": 0.0,
                "ocr_status": self.ocr_status if self.ocr_status != "LOADED" else "INVALID_CROP",
                "manual_verification_required": True,
                "warning_msg": "INVALID PLATE CROP — MANUAL VERIFICATION REQUIRED"
            }

        if self.ocr_status != "LOADED" or self.reader is None:
            return {
                "plate_text": "MANUAL VERIFICATION REQUIRED",
                "plate_number": "MANUAL VERIFICATION REQUIRED",
                "ocr_confidence": 0.0,
                "ocr_status": "UNAVAILABLE",
                "manual_verification_required": True,
                "warning_msg": "OCR MODEL UNAVAILABLE — MANUAL VERIFICATION REQUIRED"
            }

        try:
            results = self.reader.readtext(crop_mat)
            if results:
                full_text = " ".join([res[1] for res in results])
                avg_conf = sum([res[2] for res in results]) / len(results)
                plate_num = self.format_indian_plate(full_text)
                
                is_low_conf = avg_conf < 0.60
                final_text = plate_num if plate_num else "MANUAL VERIFICATION REQUIRED"
                
                return {
                    "plate_text": final_text,
                    "plate_number": final_text,
                    "ocr_confidence": round(float(avg_conf), 4),
                    "ocr_status": is_low_conf and "LOW_CONFIDENCE" or "SUCCESS",
                    "manual_verification_required": is_low_conf or not plate_num,
                    "warning_msg": is_low_conf and "LOW OCR CONFIDENCE — MANUAL VERIFICATION REQUIRED" or ""
                }
        except Exception as e:
            print(f"[!] OCR execution error: {e}")

        return {
            "plate_text": "MANUAL VERIFICATION REQUIRED",
            "plate_number": "MANUAL VERIFICATION REQUIRED",
            "ocr_confidence": 0.0,
            "ocr_status": "MANUAL VERIFICATION REQUIRED",
            "manual_verification_required": True,
            "warning_msg": "OCR FAILED — MANUAL VERIFICATION REQUIRED"
        }

ocr_engine = LicensePlateOCREngine()
