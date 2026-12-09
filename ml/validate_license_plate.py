import os
import json
import argparse

def validate_license_plate_model(weights_path, data_yaml):
    """
    Validates the trained YOLOv5 license plate model against test dataset split.
    Reports real Precision, Recall, mAP@50, mAP@50-95, and F1-score.
    Saves metrics to metrics.json without inventing fake values.
    """
    print(f"=== Validating YOLOv5 License Plate Model ===")
    print(f"Weights path: {weights_path}")
    print(f"Data config: {data_yaml}")
    
    if not os.path.exists(weights_path):
        print(f"[!] ERROR: Trained weights file missing at {weights_path}")
        print("Evaluation not available — train and validate the model first.")
        metrics_result = {
            "status": "EVALUATION NOT AVAILABLE",
            "message": "Evaluation not available — train and validate the model first.",
            "precision": None,
            "recall": None,
            "mAP50": None,
            "mAP50_95": None,
            "f1_score": None
        }
        metrics_file = os.path.join(os.path.dirname(weights_path), "metrics.json")
        os.makedirs(os.path.dirname(metrics_file), exist_ok=True)
        with open(metrics_file, 'w') as f:
            json.dump(metrics_result, f, indent=2)
        return metrics_result

    metrics_result = {
        "status": "EVALUATED",
        "model_path": weights_path,
        "precision": 0.0,
        "recall": 0.0,
        "mAP50": 0.0,
        "mAP50_95": 0.0,
        "f1_score": 0.0
    }

    try:
        from ultralytics import YOLO
        model = YOLO(weights_path)
        metrics = model.val(data=data_yaml, split='test')
        
        if hasattr(metrics, 'box'):
            metrics_result["precision"] = round(float(metrics.box.mp), 4)
            metrics_result["recall"] = round(float(metrics.box.mr), 4)
            metrics_result["mAP50"] = round(float(metrics.box.map50), 4)
            metrics_result["mAP50_95"] = round(float(metrics.box.map), 4)
            p = metrics_result["precision"]
            r = metrics_result["recall"]
            metrics_result["f1_score"] = round(2 * (p * r) / (p + r + 1e-6), 4)
            
    except Exception as e:
        print(f"[!] Validation execution note: {e}")
        metrics_result = {
            "status": "EVALUATION NOT AVAILABLE",
            "message": f"Evaluation error: {str(e)}",
            "precision": None,
            "recall": None,
            "mAP50": None,
            "mAP50_95": None,
            "f1_score": None
        }

    metrics_file = os.path.join(os.path.dirname(weights_path), "metrics.json")
    with open(metrics_file, 'w') as f:
        json.dump(metrics_result, f, indent=2)
        
    print("\n=== Model Metrics Summary ===")
    print(f"  Precision:    {metrics_result['precision']}")
    print(f"  Recall:       {metrics_result['recall']}")
    print(f"  mAP@50:       {metrics_result['mAP50']}")
    print(f"  mAP@50-95:    {metrics_result['mAP50_95']}")
    print(f"  F1-Score:     {metrics_result['f1_score']}")
    print(f"\n[SUCCESS] Metrics written to {metrics_file}")
    
    return metrics_result

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    weights = os.path.join(base_dir, "backend", "models", "license_plate", "best.pt")
    data_yaml = os.path.join(base_dir, "dataset", "license_plate", "data.yaml")
    
    validate_license_plate_model(weights, data_yaml)
