import os
import argparse
import sys

def train_yolov5_license_plate(data_yaml, epochs=50, batch_size=16, img_size=640, output_dir="backend/models/license_plate"):
    """
    Trains a custom YOLOv5 model for license plate detection.
    Saves output weights to backend/models/license_plate/best.pt.
    """
    print(f"=== Starting YOLOv5 License Plate Training ===")
    print(f"Data config: {data_yaml}")
    print(f"Epochs: {epochs} | Batch size: {batch_size} | Image size: {img_size}")
    
    os.makedirs(output_dir, exist_ok=True)
    
    try:
        from ultralytics import YOLO
        model = YOLO("yolov5su.pt")
        
        results = model.train(
            data=data_yaml,
            epochs=epochs,
            imgsz=img_size,
            batch=batch_size,
            project=output_dir,
            name="train_run",
            exist_ok=True
        )
        
        best_weights = os.path.join(output_dir, "train_run", "weights", "best.pt")
        target_weights = os.path.join(output_dir, "best.pt")
        if os.path.exists(best_weights):
            import shutil
            shutil.copy(best_weights, target_weights)
            print(f"\n[SUCCESS] Custom YOLOv5 license plate model saved to: {target_weights}")
        else:
            print(f"[!] Training completed. Target export path: {target_weights}")
            
    except ImportError:
        print("[!] Ultralytics library not found. Please install 'ultralytics'.")
    except Exception as e:
        print(f"[!] Training error: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train custom YOLOv5 model for license plate detection.")
    parser.add_argument("--data", type=str, default="dataset/license_plate/data.yaml", help="Path to data.yaml")
    parser.add_argument("--epochs", type=int, default=50, help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=16, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Image size")
    
    args = parser.parse_args()
    
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    yaml_path = os.path.isabs(args.data) and args.data or os.path.join(base_dir, args.data)
    out_dir = os.path.join(base_dir, "backend", "models", "license_plate")
    
    train_yolov5_license_plate(yaml_path, epochs=args.epochs, batch_size=args.batch, img_size=args.imgsz, output_dir=out_dir)
