
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models import Analysis, User
from app.api.dependencies import get_current_user

router = APIRouter(
    prefix="/analyses",
    tags=["Scan History"]
)


@router.get("/history")
def get_scan_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    analyses = (
        db.query(Analysis)
        .filter(Analysis.user_id == current_user.id)
        .order_by(desc(Analysis.created_at))
        .all()
    )

    return {
        "total": len(analyses),
        "analyses": [
            {
                "id": item.id,
                "predicted_class": item.predicted_class,
                "confidence": float(item.confidence),
                "status": item.analysis_status,
                "created_at": (
                    item.created_at.isoformat()
                    if item.created_at else None
                )
            }
            for item in analyses
        ]
    }
