
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.api.dependencies import get_current_user
from app.models import User, Analysis, Report

router = APIRouter(
    prefix="/doctor",
    tags=["Doctor Patient Management"]
)


def verify_doctor(current_user: User):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Doctor access required"
        )


# GET ALL PATIENTS
@router.get("/patients")
def get_all_patients(
    search: str = Query(default="", max_length=150),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_doctor(current_user)

    query = db.query(User).filter(
        User.role == "user"
    )

    if search.strip():
        keyword = f"%{search.strip()}%"
        query = query.filter(
            (User.full_name.ilike(keyword)) |
            (User.email.ilike(keyword))
        )

    patients = query.order_by(desc(User.created_at)).all()

    patient_list = []

    for patient in patients:
        total_scans = db.query(Analysis).filter(
            Analysis.user_id == patient.id
        ).count()

        completed_scans = db.query(Analysis).filter(
            Analysis.user_id == patient.id,
            Analysis.analysis_status == "completed"
        ).count()

        total_reports = db.query(Report).filter(
            Report.user_id == patient.id
        ).count()

        latest = db.query(Analysis).filter(
            Analysis.user_id == patient.id
        ).order_by(desc(Analysis.created_at)).first()

        patient_list.append({
            "id": patient.id,
            "full_name": patient.full_name,
            "email": patient.email,
            "created_at": (
                patient.created_at.isoformat()
                if patient.created_at else None
            ),
            "total_scans": total_scans,
            "completed_scans": completed_scans,
            "total_reports": total_reports,
            "latest_screening": (
                {
                    "predicted_class": latest.predicted_class,
                    "confidence": float(latest.confidence),
                    "created_at": (
                        latest.created_at.isoformat()
                        if latest.created_at else None
                    )
                } if latest else None
            )
        })

    return {
        "total_patients": len(patient_list),
        "patients": patient_list
    }


# GET SINGLE PATIENT DETAILS
@router.get("/patients/{patient_id}")
def get_patient_details(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_doctor(current_user)

    patient = db.query(User).filter(
        User.id == patient_id,
        User.role == "user"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    total_scans = db.query(Analysis).filter(
        Analysis.user_id == patient_id
    ).count()

    completed_scans = db.query(Analysis).filter(
        Analysis.user_id == patient_id,
        Analysis.analysis_status == "completed"
    ).count()

    total_reports = db.query(Report).filter(
        Report.user_id == patient_id
    ).count()

    return {
        "id": patient.id,
        "full_name": patient.full_name,
        "email": patient.email,
        "created_at": (
            patient.created_at.isoformat()
            if patient.created_at else None
        ),
        "total_scans": total_scans,
        "completed_scans": completed_scans,
        "total_reports": total_reports
    }


# GET PATIENT SCAN HISTORY
@router.get("/patients/{patient_id}/history")
def get_patient_history(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_doctor(current_user)

    patient = db.query(User).filter(
        User.id == patient_id,
        User.role == "user"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    analyses = db.query(Analysis).filter(
        Analysis.user_id == patient_id
    ).order_by(desc(Analysis.created_at)).all()

    return {
        "patient_id": patient.id,
        "patient_name": patient.full_name,
        "total_scans": len(analyses),
        "history": [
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


# GET PATIENT REPORTS
@router.get("/patients/{patient_id}/reports")
def get_patient_reports(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_doctor(current_user)

    patient = db.query(User).filter(
        User.id == patient_id,
        User.role == "user"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    reports = db.query(Report).filter(
        Report.user_id == patient_id
    ).order_by(desc(Report.generated_at)).all()

    return {
        "patient_id": patient.id,
        "patient_name": patient.full_name,
        "total_reports": len(reports),
        "reports": [
            {
                "id": item.id,
                "analysis_id": item.analysis_id,
                "report_name": item.report_name,
                "generated_at": (
                    item.generated_at.isoformat()
                    if item.generated_at else None
                )
            }
            for item in reports
        ]
    }


# GET ALL PATIENTS SCAN HISTORY (DOCTOR)
@router.get("/scan-history")
def get_all_patients_scan_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_doctor(current_user)

    analyses = (
        db.query(Analysis, User)
        .join(User, Analysis.user_id == User.id)
        .filter(User.role == "user")
        .order_by(desc(Analysis.created_at))
        .all()
    )

    return {
        "total_scans": len(analyses),
        "history": [
            {
                "id": analysis.id,
                "patient_id": patient.id,
                "patient_name": patient.full_name,
                "patient_email": patient.email,
                "predicted_class": analysis.predicted_class,
                "confidence": float(analysis.confidence or 0),
                "status": analysis.analysis_status,
                "created_at": (
                    analysis.created_at.isoformat()
                    if analysis.created_at else None
                )
            }
            for analysis, patient in analyses
        ]
    }
