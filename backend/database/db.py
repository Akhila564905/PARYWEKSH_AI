import os
import sys
import sqlite3
import json

# Ensure sys.path includes backend
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import MYSQL_CONFIG, SQLITE_PATH

class DatabaseEngine:
    """
    Database Connection Wrapper.
    Attempts MySQL connection first; falls back to SQLite transparently if MySQL is unavailable.
    """
    def __init__(self):
        self.db_type = "SQLITE"
        self.sqlite_path = SQLITE_PATH
        self.init_database()

    def get_connection(self):
        # Try MySQL if available
        try:
            import mysql.connector
            conn = mysql.connector.connect(
                host=MYSQL_CONFIG["host"],
                port=MYSQL_CONFIG["port"],
                user=MYSQL_CONFIG["user"],
                password=MYSQL_CONFIG["password"],
                database=MYSQL_CONFIG["database"]
            )
            self.db_type = "MYSQL"
            return conn
        except Exception:
            pass

        # SQLite Fallback
        conn = sqlite3.connect(self.sqlite_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        self.db_type = "SQLITE"
        return conn

    def init_database(self):
        os.makedirs(os.path.dirname(self.sqlite_path), exist_ok=True)
        conn = sqlite3.connect(self.sqlite_path)
        cursor = conn.cursor()

        # DDL for SQLite fallback matching MySQL schema
        cursor.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            role TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            registration_number TEXT UNIQUE NOT NULL,
            owner_name TEXT,
            vehicle_type TEXT,
            color TEXT,
            registered_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_code TEXT UNIQUE NOT NULL,
            user_id INTEGER,
            title TEXT NOT NULL,
            description TEXT,
            image_url TEXT,
            phone TEXT,
            address TEXT,
            latitude REAL,
            longitude REAL,
            status TEXT DEFAULT 'SUBMITTED',
            priority TEXT DEFAULT 'MEDIUM',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            incident_code TEXT UNIQUE NOT NULL,
            reporter_id INTEGER,
            location TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            status TEXT DEFAULT 'PENDING ADMIN VERIFICATION',
            dumping_confidence REAL,
            video_url TEXT,
            image_url TEXT,
            pdf_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS appeals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            fine_id INTEGER,
            vehicle_number TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'PENDING_REVIEW',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS license_plates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            incident_id INTEGER NOT NULL,
            plate_number TEXT NOT NULL,
            bbox_json TEXT,
            yolo_confidence REAL,
            ocr_confidence REAL,
            crop_image_url TEXT,
            warning_msg TEXT
        );

        CREATE TABLE IF NOT EXISTS fines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            incident_id INTEGER UNIQUE NOT NULL,
            vehicle_number TEXT NOT NULL,
            amount REAL DEFAULT 2000.00,
            status TEXT DEFAULT 'UNPAID',
            admin_remarks TEXT,
            issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fine_id INTEGER UNIQUE NOT NULL,
            transaction_id TEXT UNIQUE NOT NULL,
            payment_method TEXT NOT NULL,
            amount REAL NOT NULL,
            paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            receipt_url TEXT
        );

        CREATE TABLE IF NOT EXISTS workers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE NOT NULL,
            worker_code TEXT UNIQUE NOT NULL,
            phone TEXT,
            status TEXT DEFAULT 'AVAILABLE'
        );

        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_id INTEGER UNIQUE NOT NULL,
            worker_id INTEGER NOT NULL,
            assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            deadline TIMESTAMP,
            priority TEXT DEFAULT 'MEDIUM',
            instructions TEXT,
            status TEXT DEFAULT 'ASSIGNED',
            before_img TEXT,
            after_img TEXT,
            completed_at TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS waste_classifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            scan_type TEXT,
            image_url TEXT,
            waste_category TEXT,
            item_detected TEXT,
            confidence REAL,
            bin_recommendation TEXT,
            instructions TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS worker_segregations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            assignment_id INTEGER,
            worker_id INTEGER NOT NULL,
            wet_kg REAL DEFAULT 0.0,
            dry_kg REAL DEFAULT 0.0,
            plastic_kg REAL DEFAULT 0.0,
            paper_kg REAL DEFAULT 0.0,
            glass_kg REAL DEFAULT 0.0,
            metal_kg REAL DEFAULT 0.0,
            hazardous_kg REAL DEFAULT 0.0,
            ewaste_kg REAL DEFAULT 0.0,
            logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS hotspot_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hotspot_name TEXT NOT NULL,
            address TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            image_url TEXT,
            waste_level TEXT DEFAULT 'HIGH',
            waste_category TEXT,
            remarks TEXT,
            status TEXT DEFAULT 'REPORTED',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS admin_verifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            incident_id INTEGER NOT NULL,
            admin_id INTEGER NOT NULL,
            decision TEXT NOT NULL,
            fine_amount REAL DEFAULT 2000.00,
            remarks TEXT,
            verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS garbage_dump_incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            captured_image TEXT NOT NULL,
            incident_date TEXT NOT NULL,
            incident_time TEXT NOT NULL,
            detected_garbage_type TEXT NOT NULL,
            detection_confidence REAL NOT NULL,
            person_detected INTEGER NOT NULL DEFAULT 1,
            incident_status TEXT NOT NULL DEFAULT 'CONFIRMED_DUMPING',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        try:
            cursor.execute("ALTER TABLE incidents ADD COLUMN pdf_url TEXT")
        except Exception:
            pass

        conn.commit()
        conn.close()
        
        self.seed_demo_data()

    def seed_demo_data(self):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM users")
        count = cursor.fetchone()[0]

        if count == 0:
            print("[+] Seeding initial demo datasets for EcoGuard AI...")
            # 1. Users
            users_data = [
                ('admin', 'admin', 'Municipal Authority Admin', 'admin@ecoguard.gov.in', '9876543210', 'admin'),
                ('user', 'user', 'Anil Kumar (Citizen) [DEMO DATA]', 'anil.user@gmail.com', '9876543211', 'user'),
                ('worker', 'worker', 'Ramesh Worker (Municipal) [DEMO DATA]', 'ramesh.worker@clean.gov.in', '9876543212', 'worker'),
                ('reporter', 'reporter', 'Priya Sharma (Violation Reporter) [DEMO DATA]', 'priya.reporter@citywatch.org', '9876543213', 'reporter')
            ]
            for u in users_data:
                cursor.execute(
                    "INSERT INTO users (username, password_hash, name, email, phone, role) VALUES (?, ?, ?, ?, ?, ?)",
                    u
                )

            # 2. Worker record
            cursor.execute("INSERT INTO workers (user_id, worker_code, phone, status) VALUES (3, 'WRK-2026-004', '9876543212', 'BUSY')")

            # 3. Vehicle records [DEMO DATA]
            cursor.execute("INSERT INTO vehicles (registration_number, owner_name, vehicle_type, color) VALUES ('TS09AB1234', 'K. Rajesh [DEMO DATA]', 'Commercial Pickup', 'White')")
            cursor.execute("INSERT INTO vehicles (registration_number, owner_name, vehicle_type, color) VALUES ('TS07EX9988', 'M. Venkatesh [DEMO DATA]', 'Mini Van', 'Silver')")

            # 4. Incidents & Fines [DEMO DATA]
            cursor.execute("""
                INSERT INTO incidents (incident_code, reporter_id, location, latitude, longitude, status, dumping_confidence, image_url)
                VALUES ('INC-2026-00124', 4, 'Banjara Hills Road No 12, Hyderabad [DEMO DATA]', 17.4156, 78.4347, 'APPROVED', 0.9450, '/uploads/evidence/dump_demo_1.jpg')
            """)

            cursor.execute("""
                INSERT INTO license_plates (incident_id, plate_number, yolo_confidence, ocr_confidence, crop_image_url)
                VALUES (1, 'TS09AB1234', 0.9620, 0.9170, '/uploads/plate_crops/crop_demo_1.jpg')
            """)

            cursor.execute("""
                INSERT INTO fines (incident_id, vehicle_number, amount, status, admin_remarks)
                VALUES (1, 'TS09AB1234', 2000.00, 'UNPAID', 'Confirmed illegal waste unloading from vehicle via camera feed. [DEMO DATA]')
            """)

            # 5. Pending Incident for Admin Review [DEMO DATA]
            cursor.execute("""
                INSERT INTO incidents (incident_code, reporter_id, location, latitude, longitude, status, dumping_confidence, image_url)
                VALUES ('INC-2026-00125', 4, 'Jubilee Hills Checkpost, Hyderabad [DEMO DATA]', 17.4325, 78.4070, 'PENDING ADMIN VERIFICATION', 0.9120, '/uploads/evidence/dump_demo_2.jpg')
            """)
            cursor.execute("""
                INSERT INTO license_plates (incident_id, plate_number, yolo_confidence, ocr_confidence, crop_image_url)
                VALUES (2, 'TS07EX9988', 0.9410, 0.8850, '/uploads/plate_crops/crop_demo_2.jpg')
            """)

            # 6. Citizen Complaint & Worker Assignment [DEMO DATA]
            cursor.execute("""
                INSERT INTO complaints (complaint_code, user_id, title, description, address, latitude, longitude, status, priority)
                VALUES ('CMP-2026-00101', 2, 'Garbage Accumulation near Metro Pillar 42 [DEMO DATA]', 'Heavy plastic and dry waste overflow creating health hazard.', 'Hitec City Metro Station, Hyderabad', 17.4474, 78.3762, 'ASSIGNED', 'HIGH')
            """)

            cursor.execute("""
                INSERT INTO assignments (complaint_id, worker_id, deadline, priority, instructions, status)
                VALUES (1, 1, '2026-09-07 18:00:00', 'HIGH', 'Clear garbage completely, segregate dry vs wet waste, and upload after-cleaning photo.', 'IN_PROGRESS')
            """)

            # 7. Hotspot Report [DEMO DATA]
            cursor.execute("""
                INSERT INTO hotspot_reports (hotspot_name, address, latitude, longitude, waste_level, waste_category, remarks)
                VALUES ('Madhapur Railway Underpass Hotspot [DEMO DATA]', 'Madhapur Main Road, Hyderabad', 17.4486, 78.3908, 'HIGH', 'Mixed Dry & Construction Waste', 'Repeated night dumping reported by local residents.')
            """)

            conn.commit()
            print("[+] Demo dataset seeded successfully!")

        conn.close()

db_engine = DatabaseEngine()
