
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models import Analysis, Report, User
from app.api.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["User Dashboard"])


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_id = current_user.id

    total_analyses = db.query(Analysis).filter(
        Analysis.user_id == user_id
    ).count()

    completed_analyses = db.query(Analysis).filter(
        Analysis.user_id == user_id,
        Analysis.analysis_status == "completed"
    ).count()

    total_reports = db.query(Report).filter(
        Report.user_id == user_id
    ).count()

    latest = db.query(Analysis).filter(
        Analysis.user_id == user_id
    ).order_by(desc(Analysis.created_at)).first()

    recent_analyses = db.query(Analysis).filter(
        Analysis.user_id == user_id
    ).order_by(desc(Analysis.created_at)).limit(5).all()

    return {
        "total_analyses": total_analyses,
        "completed_analyses": completed_analyses,
        "reports_available": total_reports,
        "pending_analyses": 0,
        "latest_screening": (
            {
                "predicted_class": latest.predicted_class,
                "confidence": float(latest.confidence),
                "created_at": latest.created_at.isoformat()
            } if latest else None
        ),
        "recent_analyses": [
            {
                "id": item.id,
                "predicted_class": item.predicted_class,
                "confidence": float(item.confidence),
                "status": item.analysis_status,
                "created_at": item.created_at.isoformat()
            }
            for item in recent_analyses
        ]
    }
