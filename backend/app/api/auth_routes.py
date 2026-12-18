
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    AuthResponse,
    UserResponse
)
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token
)
from app.api.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ==========================================
# PATIENT SELF REGISTRATION
# ==========================================
@router.post("/register", response_model=AuthResponse, status_code=201)
def register(data: RegisterRequest, db: Session = Depends(get_db)):

    email = data.email.strip().lower()
    full_name = data.full_name.strip()

    if len(data.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=422,
            detail="Password must not exceed 72 bytes."
        )

    if len(full_name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Please enter a valid full name."
        )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    new_user = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(data.password),
        role="user"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create account."
        )

    token = create_access_token(new_user.id, new_user.role)

    return AuthResponse(
        access_token=token,
        user=UserResponse(
            id=new_user.id,
            full_name=new_user.full_name,
            email=new_user.email,
            role=new_user.role
        )
    )


# ==========================================
# DOCTOR CREATES PATIENT ACCOUNT
# ==========================================
@router.post(
    "/create-patient",
    response_model=UserResponse,
    status_code=201
)
def create_patient(
    data: RegisterRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only Doctor/Admin can create patient accounts
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only doctors can create patient accounts."
        )

    email = data.email.strip().lower()
    full_name = data.full_name.strip()

    if len(full_name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Please enter a valid patient name."
        )

    if len(data.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=422,
            detail="Password must not exceed 72 bytes."
        )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    patient = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(data.password),
        role="user"
    )

    try:
        db.add(patient)
        db.commit()
        db.refresh(patient)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create patient account."
        )

    return UserResponse(
        id=patient.id,
        full_name=patient.full_name,
        email=patient.email,
        role=patient.role
    )


# ==========================================
# LOGIN
# ==========================================
@router.post("/login", response_model=AuthResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):

    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token(user.id, user.role)

    return AuthResponse(
        access_token=token,
        user=UserResponse(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            role=user.role
        )
    )


# ==========================================
# UPDATE PROFILE
# ==========================================
@router.put("/update-profile", response_model=UserResponse)
def update_profile(
    full_name: str,
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    full_name = full_name.strip()
    email = email.strip().lower()

    if len(full_name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Please enter a valid full name."
        )

    if not email or "@" not in email:
        raise HTTPException(
            status_code=422,
            detail="Please enter a valid email address."
        )

    existing_user = db.query(User).filter(
        User.email == email,
        User.id != current_user.id
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This email address is already registered."
        )

    current_user.full_name = full_name
    current_user.email = email

    try:
        db.commit()
        db.refresh(current_user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update profile."
        )

    return UserResponse(
        id=current_user.id,
        full_name=current_user.full_name,
        email=current_user.email,
        role=current_user.role
    )
