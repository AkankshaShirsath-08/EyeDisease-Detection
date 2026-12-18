
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.api.auth_routes import router as auth_router
from app.api.dashboard_routes import router as dashboard_router
from app.api.doctor_dashboard_routes import router as doctor_dashboard_router
from app.api.history_routes import router as history_router
from app.api.reports_routes import router as reports_router
from app.api.doctor_patient_routes import router as doctor_patient_router


app = FastAPI(
    title="EyeInsight AI API",
    version="1.0.0",
    description="AI-based retinal image screening with Explainable AI"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Existing APIs
app.include_router(router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
app.include_router(history_router, prefix="/api/v1")
app.include_router(reports_router, prefix="/api/v1")

# Doctor Dashboard API
app.include_router(
    doctor_dashboard_router,
    prefix="/api/v1"
)
# Doctor Patient Management API
app.include_router(
    doctor_patient_router,
    prefix="/api/v1"
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "project": "EyeInsight AI",
        "model_status": "trained"
    }
