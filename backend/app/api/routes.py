
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Form
from sqlalchemy.orm import Session
from PIL import Image, UnidentifiedImageError
from pathlib import Path
from io import BytesIO
import base64
import uuid

from app.database import get_db
from app.models import Analysis, PredictionScore, User
from app.api.dependencies import get_current_user
from app.services.model_service import predict_image
from app.services.xai_service import generate_gradcam, gradcam_status

router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024
ALLOWED = {"image/jpeg", "image/png"}

BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BASE_DIR / "uploads"
ORIGINAL_DIR = UPLOAD_DIR / "original"
HEATMAP_DIR = UPLOAD_DIR / "gradcam" / "heatmaps"
OVERLAY_DIR = UPLOAD_DIR / "gradcam" / "overlays"

for folder in [ORIGINAL_DIR, HEATMAP_DIR, OVERLAY_DIR]:
    folder.mkdir(parents=True, exist_ok=True)


async def read_uploaded_image(file: UploadFile):
    if file.content_type not in ALLOWED:
        raise HTTPException(
            status_code=415,
            detail="Only JPG and PNG images are supported."
        )

    raw = await file.read()

    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(raw) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Maximum image size is 5 MB.")

    try:
        image = Image.open(BytesIO(raw))
        image.verify()
        image = Image.open(BytesIO(raw)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="File is not a valid image.")

    return image


def image_to_base64(image):
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


@router.post("/analyses")
async def create_analysis(file: UploadFile = File(...)):
    image = await read_uploaded_image(file)
    result = predict_image(image)

    return {
        **result,
        "analysis_status": "completed"
    }


@router.post("/analyses/with-gradcam")
async def create_analysis_with_gradcam(
    file: UploadFile = File(...),
    patient_id: int = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only Doctor/Admin can perform analysis
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only doctors can perform eye analysis."
        )

    # Find selected patient
    patient = db.query(User).filter(
        User.id == patient_id,
        User.role == "user"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found."
        )

    image = await read_uploaded_image(file)

    prediction = predict_image(image)
    explanation = generate_gradcam(image)

    unique_name = f"{uuid.uuid4().hex}.png"

    original_path = ORIGINAL_DIR / unique_name
    heatmap_path = HEATMAP_DIR / unique_name
    overlay_path = OVERLAY_DIR / unique_name

    relative_original = f"uploads/original/{unique_name}"
    relative_heatmap = f"uploads/gradcam/heatmaps/{unique_name}"
    relative_overlay = f"uploads/gradcam/overlays/{unique_name}"

    try:
        image.save(original_path, format="PNG")
        explanation["heatmap"].save(heatmap_path, format="PNG")
        explanation["overlay"].save(overlay_path, format="PNG")

        analysis = Analysis(
            user_id=patient.id,
            doctor_id=current_user.id,
            image_path=relative_original,
            predicted_class=prediction["predicted_class"],
            confidence=prediction["confidence"],
            analysis_status="completed",
            gradcam_heatmap_path=relative_heatmap,
            gradcam_overlay_path=relative_overlay
        )

        db.add(analysis)
        db.flush()

        scores = prediction["scores"]

        prediction_score = PredictionScore(
            analysis_id=analysis.id,
            cataract_score=scores["Cataract"],
            diabetic_retinopathy_score=scores["Diabetic Retinopathy"],
            glaucoma_score=scores["Glaucoma"],
            normal_score=scores["Normal"]
        )

        db.add(prediction_score)
        db.commit()
        db.refresh(analysis)

    except Exception:
        db.rollback()

        for path in [original_path, heatmap_path, overlay_path]:
            if path.exists():
                path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Unable to save analysis. Please try again."
        )

    return {
        **prediction,
        "analysis_id": analysis.id,
        "patient_id": patient.id,
        "patient_name": patient.full_name,
        "doctor_id": current_user.id,
        "analysis_status": "completed",
        "gradcam": {
            "available": True,
            "heatmap": image_to_base64(explanation["heatmap"]),
            "overlay": image_to_base64(explanation["overlay"])
        }
    }


@router.get("/xai/status")
def xai_status():
    return gradcam_status()
