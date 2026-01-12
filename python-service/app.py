# import multiprocessing
# multiprocessing.set_start_method('spawn', force=True)
# # Force 'spawn' method for CUDA compatibility on Windows

import os
import tempfile
import torch
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from deepforest import main as deepforest_main
from PIL import Image
import io

app = FastAPI(
    title="Biodiversity Counter API",
    description="Bird & Tree counting using custom YOLOv8 and DeepForest models",
    version="1.0.0"
)

# CORS - adjust origins for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your frontend domain in production, e.g., ["https://yourapp.com"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------- GPU Detection -------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
print(device,torch.cuda.is_available())
print(f"Using device: {device.upper()} {'(GPU)' if device == 'cuda' else '(CPU)'}")

# ------------------- BIRD MODEL -------------------
print("Loading custom YOLOv8 bird model...")
model_bird = YOLO("model_bird.pt")
if device == "cuda":
    model_bird.to(device)
print("Bird model loaded.")

# ------------------- TREE MODEL -------------------
print("Loading DeepForest pre-trained tree model...")
tree_model = deepforest_main.deepforest()
tree_model.load_model(model_name="weecology/deepforest-tree", revision="main")

# Windows + performance fixes
tree_model.config["workers"] = 0
tree_model.create_trainer()

# Move to GPU if available
if device == "cuda":
    tree_model.model.to("cuda")
    print("DeepForest model moved to GPU!")

# Tiling settings (same as your laptop script)
PATCH_SIZE = 800
PATCH_OVERLAP = 0.1
IOU_THRESHOLD = 0.25

print("DeepForest model fully loaded and ready.")

# ------------------- ENDPOINTS -------------------

@app.get("/health")
async def health_check():
    return {"status": "healthy", "device": device}

@app.post("/predict-birds")
async def predict_birds(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")

        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            img.save(tmp.name)
            temp_path = tmp.name

        # SAHI for accurate detection on large images
        from sahi import AutoDetectionModel
        from sahi.predict import get_sliced_prediction

        detection_model = AutoDetectionModel.from_pretrained(
            model_type="yolov8",
            model_path="model_bird.pt",
            confidence_threshold=0.1,
            device=device,  # Auto-use GPU!
        )

        result = get_sliced_prediction(
            image=temp_path,
            detection_model=detection_model,
            slice_height=800,
            slice_width=800,
            overlap_height_ratio=0.1,
            overlap_width_ratio=0.1,
        )

        bird_count = len(result.object_prediction_list)
        return {"bird_count": bird_count}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Bird prediction failed: {str(e)}")
    finally:
        if 'temp_path' in locals() and os.path.exists(temp_path):
            os.remove(temp_path)


@app.post("/predict-trees")
async def predict_trees(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert("RGB")

        suffix = os.path.splitext(file.filename)[1] or ".jpg"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            img.save(tmp.name)
            temp_path = tmp.name

        # Exact same as your working laptop script
        boxes = tree_model.predict_tile(
            raster_path=temp_path,
            patch_size=PATCH_SIZE,
            patch_overlap=PATCH_OVERLAP,
            iou_threshold=IOU_THRESHOLD
        )

        tree_count = len(boxes) if boxes is not None and not boxes.empty else 0
        return {"tree_count": tree_count}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tree prediction failed: {str(e)}")
    finally:
        if 'temp_path' in locals() and os.path.exists(temp_path):
            os.remove(temp_path)