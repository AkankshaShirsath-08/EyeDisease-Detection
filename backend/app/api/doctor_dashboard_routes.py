
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.database import get_db
from app.api.dependencies import get_current_user
from app.models import Analysis, Report, User

router = APIRouter(
    prefix="/dashboard",
    tags=["Doctor Dashboard"]
)


@router.get("/doctor-summary")
def get_doctor_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Admin / Doctor authorization
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Doctor access required"
        )

    # Total registered patients
    total_patients = db.query(User).filter(
        User.role == "user"
    ).count()

    # Total scans
    total_scans = db.query(Analysis).count()

    # Completed scans
    completed_scans = db.query(Analysis).filter(
        Analysis.analysis_status == "completed"
    ).count()

    # Failed scans
    failed_scans = db.query(Analysis).filter(
        Analysis.analysis_status == "failed"
    ).count()

    # Total generated reports
    total_reports = db.query(Report).count()

    # Disease-wise statistics
    disease_rows = (
        db.query(
            Analysis.predicted_class,
            func.count(Analysis.id)
        )
        .filter(
            Analysis.analysis_status == "completed"
        )
        .group_by(Analysis.predicted_class)
        .all()
    )

    disease_statistics = [
        {
            "disease": disease,
            "count": count
        }
        for disease, count in disease_rows
    ]

    # Recent patient analysis activity
    recent_rows = (
        db.query(Analysis, User)
        .join(
            User,
            Analysis.user_id == User.id
        )
        .order_by(desc(Analysis.created_at))
        .limit(5)
        .all()
    )

    recent_activity = [
        {
            "analysis_id": analysis.id,
            "patient_name": patient.full_name,
            "patient_email": patient.email,
            "predicted_class": analysis.predicted_class,
            "confidence": float(analysis.confidence),
            "status": analysis.analysis_status,
            "created_at": (
                analysis.created_at.isoformat()
                if analysis.created_at else None
            )
        }
        for analysis, patient in recent_rows
    ]

    return {
        "total_patients": total_patients,
        "total_scans": total_scans,
        "completed_scans": completed_scans,
        "failed_scans": failed_scans,
        "total_reports": total_reports,
        "disease_statistics": disease_statistics,
        "recent_activity": recent_activity
    }
