<div align="center">

# PARYWEKSH

### Proactive, AI-based Recognition for Yard-Waste Event Knowledge, Surveillance, and Handling

**An AI-Assisted Waste Dumping Detection, Evidence Analysis, Verification, and Cleanup Coordination Platform**

</div>

---

## Overview

Improper waste dumping poses environmental and public-health challenges. Reviewing reports, verifying evidence, identifying potential violations, and coordinating cleanup operations can be difficult when these activities are handled separately.

**PARYWEKSH** is a web-based platform that integrates Artificial Intelligence, Computer Vision, and Full-Stack Web Technologies to support the reporting, analysis, verification, and administration of suspected illegal waste-dumping incidents.

The platform combines image and video analysis with role-based workflows, enabling citizens, reporters, administrators, and municipal workers to participate in a unified incident-management process.

> **Important:** AI-generated detections serve only as supporting evidence and do not constitute proof of a violation. All reported incidents require human review and verification before any administrative action is taken.

---

## Key Features

- Incident reporting with image and video evidence submission
- AI-assisted waste and object detection using YOLOv8
- Video-based object tracking using DeepSORT
- License-plate text recognition using EasyOCR
- Human verification and administrative review workflow
- Role-based access control
- Cleanup task assignment and progress monitoring
- PDF incident report generation
- Centralized complaint and evidence management

---

## Application Screenshots

### Home Page

![Home Page](project_outputs/home_page.png)

### Violation Reporter Dashboard

![Violation Reporter Dashboard](project_outputs/violation_reporter_dashboard.png)

### Citizen Dashboard

![Citizen Dashboard](project_outputs/citizen_dashboard.png)

### Municipal Administration Dashboard

![Admin Dashboard](project_outputs/admin_dashboard.png)

### Citizen Complaints Management

![Admin Complaints Management](project_outputs/admin_complaints_management.png)

### Municipal Worker Dashboard

![Worker Dashboard](project_outputs/worker_dashboard.png)

### Generated Incident Report

![Incident Report](project_outputs/incident_report.png)

---

## User Roles

| Role | Responsibility |
|------|------|
| Citizen | Submit complaints and track complaint status |
| Violation Reporter | Upload evidence related to suspected waste-dumping incidents |
| Administrator | Review evidence, verify incidents, manage complaints, and coordinate cleanup activities |
| Municipal Worker | View assigned cleanup tasks and update work progress |

---

## Technology Stack

| Layer | Technologies |
|---------|-------------|
| Frontend | React.js, Vite, JavaScript |
| Backend | Python, Flask |
| Database | MySQL |
| Computer Vision | OpenCV |
| Object Detection | YOLOv8 |
| Object Tracking | DeepSORT |
| OCR | EasyOCR |
| Report Generation | ReportLab |

---

## System Architecture

```text
Frontend (React.js)
        │
        ▼
Flask Backend API
        │
        ├── MySQL Database
        │
        ├── YOLOv8 Detection Engine
        │
        ├── DeepSORT Tracking Module
        │
        ├── EasyOCR Recognition Module
        │
        └── PDF Report Generation
```

## System Workflow

```mermaid
flowchart TD
    A[Citizen / Violation Reporter] --> B[Submit Incident Details and Evidence]
    B --> C[Flask Backend]
    C --> D[Image and Video Processing]
    D --> E[YOLOv8 Object Detection]
    E --> F[DeepSORT Object Tracking]
    E --> G[EasyOCR Number Plate Recognition]
    F --> H[AI-Assisted Evidence Summary]
    G --> H
    H --> I[Administrator Review]
    I --> J[Decision and Verification]
    J --> K[Cleanup Assignment]
    K --> L[Municipal Worker]
    L --> M[Progress Update]
```

---

## Repository Structure

```text
PARYWEKSH_AI/
├── backend/
├── frontend/
├── ml/
├── project_outputs/
├── README.md
└── requirements.txt
```

---

## Getting Started

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- MySQL Server
- Git

### Clone Repository

```bash
git clone https://github.com/Akhila564905/PARYWEKSH_AI.git
cd PARYWEKSH_AI
```

### Backend Setup

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Configuration and Security

- Store credentials securely using environment variables.
- Do not commit passwords, API keys, or secret credentials.
- Protect uploaded evidence and sensitive data.
- Large datasets and trained model weights are intentionally excluded from this repository.

---

## Limitations

- Detection accuracy depends on image quality, lighting conditions, camera angles, and environmental factors.
- OCR performance depends on number-plate visibility and image resolution.
- Vehicle identification requires human verification.
- AI outputs should not be treated as legal proof.
- Administrative review remains an essential part of the workflow.

---

## Future Enhancements

- Improved object-detection accuracy
- Enhanced license-plate recognition performance
- Advanced analytics and reporting dashboards
- Mobile application support
- Automated testing and deployment pipelines
- Expanded municipal-management capabilities

---

## Academic Project

PARYWEKSH was developed as a final-year B.Tech major project to demonstrate the integration of Artificial Intelligence, Computer Vision, and Full-Stack Web Technologies for smart waste-management workflows.

---

## Project Contributors

- **Akhila Akula**
- **Naveena Avadutha**
- **Jeevan Reddy Bokka**
- **Anil Bolamoni**

---

## License

This repository is shared for academic and demonstration purposes.

© PARYWEKSH Project Team
