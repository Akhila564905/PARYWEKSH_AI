import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

# AI Model Directories & Paths
# All four features use the same trained YOLO weights
LICENSE_PLATE_MODEL = r"C:/ILLEGAL_DUMPING_MAJOR_PROJECT_TEAM2/ecoguard_major_project/dataset/runs/detect/train-5/weights/best.pt"
GARBAGE_MODEL = r"C:/ILLEGAL_DUMPING_MAJOR_PROJECT_TEAM2/ecoguard_major_project/dataset/runs/detect/train-5/weights/best.pt"
PERSON_VEHICLE_MODEL = r"C:/ILLEGAL_DUMPING_MAJOR_PROJECT_TEAM2/ecoguard_major_project/dataset/runs/detect/train-5/weights/best.pt"

# Confidence Thresholds
LICENSE_PLATE_CONF_THRESHOLD = 0.50
OCR_CONF_THRESHOLD = 0.60
ILLEGAL_DUMPING_CONF_THRESHOLD = 0.70

# Storage & Upload Paths
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
EVIDENCE_DIR = os.path.join(UPLOADS_DIR, "evidence")
PLATE_CROPS_DIR = os.path.join(UPLOADS_DIR, "plate_crops")
PDF_REPORTS_DIR = os.path.join(UPLOADS_DIR, "pdf_reports")
CLEANING_PHOTOS_DIR = os.path.join(UPLOADS_DIR, "cleaning_photos")

for d in [EVIDENCE_DIR, PLATE_CROPS_DIR, PDF_REPORTS_DIR, CLEANING_PHOTOS_DIR]:
    os.makedirs(d, exist_ok=True)

# Database Configuration (MySQL Primary with SQLite Fallback)
MYSQL_CONFIG = {
    "host": os.environ.get("MYSQL_HOST", "localhost"),
    "port": int(os.environ.get("MYSQL_PORT", 3306)),
    "user": os.environ.get("MYSQL_USER", "root"),
    "password": os.environ.get("MYSQL_PASSWORD", ""),
    "database": os.environ.get("MYSQL_DB", "ecoguard_db")
}

SQLITE_PATH = os.path.join(BASE_DIR, "database", "ecoguard_fallback.db")

# Secret key for JWT/Session
SECRET_KEY = os.environ.get("SECRET_KEY", "ecoguard_ai_super_secret_btech_key_2026")
