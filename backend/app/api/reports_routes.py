
from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from app.database import get_db
from app.models import Analysis, Report, User
from app.api.dependencies import get_current_user


router = APIRouter(tags=["Reports"])

BASE_DIR = Path(__file__).resolve().parents[2]
REPORT_DIR = BASE_DIR / "uploads" / "reports"
REPORT_DIR.mkdir(parents=True, exist_ok=True)


def patient_name(user):
    return getattr(user, "full_name", None) or "Patient"


def resolve_upload_path(relative_path):
    if not relative_path:
        return None

    path = (BASE_DIR / relative_path).resolve()
    upload_root = (BASE_DIR / "uploads").resolve()

    if not path.is_relative_to(upload_root):
        return None

    return path


def generate_report_pdf(analysis, report_path, patient_name, report_date=None):

    c = canvas.Canvas(str(report_path), pagesize=A4)
    c.setTitle("Retinal Screening Report")

    w, h = A4

    ink = colors.HexColor("#111111")
    blue = colors.HexColor("#1f3a68")
    grey = colors.HexColor("#666666")

    report_date = report_date or datetime.now()
    fmt = "%d-%m-%Y %I:%M %p"
    result = analysis.predicted_class

    def text(x, y, s, size=10, color=ink, bold=False):
        c.setFillColor(color)
        c.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        c.drawString(x, y, str(s))

    def line(y, color=colors.HexColor("#bbbbbb"), width=0.7):
        c.setStrokeColor(color)
        c.setLineWidth(width)
        c.line(40, y, w - 40, y)

    def section(y, title):
        text(40, y, title, 11, blue, True)
        line(y - 6)
        return y - 24

    text(40, h - 55, "EyeInsight AI", 22, blue, True)
    text(40, h - 72, "Retinal Screening Centre (academic prototype)", 9, grey)
    text(w - 230, h - 55, "RETINAL SCREENING REPORT", 11, ink, True)

    line(h - 84, blue, 2)

    y = h - 105

    scanned = (
        analysis.created_at.strftime(fmt)
        if analysis.created_at else "-"
    )

    details = [
        (("Patient name", patient_name), ("Report no.", f"EI-{analysis.id:05d}")),
        (("Age / Gender", "Not provided"), ("Scan date", scanned)),
        (("Referred by", "Doctor"), ("Report date", report_date.strftime(fmt)))
    ]

    for left, right in details:
        for x, (label, value) in ((40, left), (320, right)):
            text(x, y, label, 9, grey)
            text(x + 80, y, value, 10, bold=True)
        y -= 18

    y = section(y - 10, "EXAMINATION")
    text(40, y, "Retinal fundus image screening, AI-assisted (four categories).")

    y = section(y - 30, "RETINAL IMAGES")

    third = (w - 100) / 3

    image_items = [
        ("Fundus image", analysis.image_path),
        ("Grad-CAM heatmap", analysis.gradcam_heatmap_path),
        ("Grad-CAM overlay", analysis.gradcam_overlay_path)
    ]

    for i, (title, relative_path) in enumerate(image_items):

        x = 40 + i * (third + 10)
        image_path = resolve_upload_path(relative_path)

        c.setFillColor(colors.black)
        c.rect(x, y - 140, third, 145, stroke=0, fill=1)

        if image_path and image_path.is_file():
            c.drawImage(
                str(image_path),
                x + 3,
                y - 137,
                third - 6,
                139,
                preserveAspectRatio=True,
                anchor="c"
            )
        else:
            c.setFillColor(colors.white)
            c.setFont("Helvetica", 9)
            c.drawCentredString(
                x + third / 2,
                y - 70,
                "Image not available"
            )

        text(x, y - 154, title, 9, grey)

    text(
        40,
        y - 170,
        "Grad-CAM shows where the AI model focused. It does not mark confirmed disease.",
        8,
        grey
    )

    y = section(y - 195, "FINDINGS")

    for label, value in (
        ("Screening category", result),
        ("Model confidence", f"{float(analysis.confidence):.2f}%")
    ):
        text(40, y, label, 10, grey)
        text(180, y, value, 10, bold=True)
        y -= 17

    y = section(y - 10, "IMPRESSION")

    if result == "Normal":
        impression = (
            "No features of the trained disease categories were detected "
            "by the model."
        )
    else:
        impression = (
            f"AI screening prediction: {result}. "
            "Clinical confirmation is required."
        )

    text(40, y, impression, 11, bold=True)

    y = section(y - 30, "ADVICE")
    text(40, y, "Comprehensive eye examination by an ophthalmologist.")

    y = section(y - 30, "DOCTOR'S REMARKS")
    line(y - 8)
    line(y - 30)

    text(350, 100, "______________________", 10)
    text(350, 86, "Ophthalmologist: signature and stamp", 9, grey)

    line(62)

    text(
        40,
        48,
        "AI-generated screening report. Not a medical diagnosis unless reviewed and signed by a qualified ophthalmologist.",
        8,
        grey
    )

    c.save()


def get_authorized_analysis(analysis_id, current_user, db):

    query = db.query(Analysis).filter(
        Analysis.id == analysis_id
    )

    if current_user.role == "admin":
        query = query.filter(
            Analysis.doctor_id == current_user.id
        )

    elif current_user.role == "user":
        query = query.filter(
            Analysis.user_id == current_user.id
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to access reports."
        )

    analysis = query.first()

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    return analysis


def get_authorized_report(report_id, current_user, db):

    query = (
        db.query(Report, Analysis)
        .join(Analysis, Report.analysis_id == Analysis.id)
        .filter(Report.id == report_id)
    )

    if current_user.role == "admin":
        query = query.filter(
            Analysis.doctor_id == current_user.id
        )

    elif current_user.role == "user":
        query = query.filter(
            Report.user_id == current_user.id,
            Analysis.user_id == current_user.id
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to access this report."
        )

    record = query.first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    return record


# GET REPORTS
@router.get("/reports")
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = (
        db.query(Report, Analysis)
        .join(Analysis, Report.analysis_id == Analysis.id)
    )

    if current_user.role == "admin":
        query = query.filter(
            Analysis.doctor_id == current_user.id
        )

    elif current_user.role == "user":
        query = query.filter(
            Report.user_id == current_user.id
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="Not authorized."
        )

    records = query.order_by(
        Report.generated_at.desc()
    ).all()

    return {
        "total": len(records),
        "reports": [
            {
                "id": report.id,
                "analysis_id": report.analysis_id,
                "patient_id": report.user_id,
                "patient_name": (
                    db.query(User.full_name)
                    .filter(User.id == report.user_id)
                    .scalar()
                ),
                "report_name": report.report_name,
                "generated_at": report.generated_at
            }
            for report, analysis in records
        ]
    }


# GENERATE REPORT
@router.post("/reports/generate/{analysis_id}")
def create_report(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    analysis = get_authorized_analysis(
        analysis_id,
        current_user,
        db
    )

    if analysis.analysis_status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Report can only be generated for completed analysis."
        )

    patient = db.query(User).filter(
        User.id == analysis.user_id,
        User.role == "user"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient account not found."
        )

    existing_report = db.query(Report).filter(
        Report.analysis_id == analysis.id
    ).first()

    if existing_report:
        return {
            "message": "Report already exists.",
            "report_id": existing_report.id,
            "report_name": existing_report.report_name
        }

    report_name = f"Eye_Screening_Report_{analysis.id}.pdf"

    report_path = (
        REPORT_DIR /
        f"user_{patient.id}_analysis_{analysis.id}.pdf"
    )

    try:
        generate_report_pdf(
            analysis,
            report_path,
            patient_name(patient)
        )

        report = Report(
            user_id=patient.id,
            analysis_id=analysis.id,
            report_name=report_name,
            pdf_path=str(report_path)
        )

        db.add(report)
        db.commit()
        db.refresh(report)

    except Exception:
        db.rollback()

        if report_path.exists():
            report_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Unable to generate report. Please try again."
        )

    return {
        "message": "Report generated successfully.",
        "report_id": report.id,
        "report_name": report.report_name,
        "patient_id": patient.id,
        "analysis_id": analysis.id
    }


# DOWNLOAD REPORT
@router.get("/reports/{report_id}/download")
def download_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    report, analysis = get_authorized_report(
        report_id,
        current_user,
        db
    )

    patient = db.query(User).filter(
        User.id == report.user_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient account not found."
        )

    report_path = Path(report.pdf_path).resolve()

    if not report_path.is_relative_to(REPORT_DIR.resolve()):
        raise HTTPException(
            status_code=403,
            detail="Invalid report path."
        )

    if not report_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found."
        )

    return FileResponse(
        path=str(report_path),
        media_type="application/pdf",
        filename=report.report_name
    )
