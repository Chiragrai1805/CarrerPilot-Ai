
from urllib import request

from urllib import request

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import random
from email_service import send_otp_email
from database import get_db
from models import User
from schemas import (
    SignupRequest,
    LoginRequest,
    VerifyOTPRequest,
    ResendOTPRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)

from security import (
    hash_password,
    verify_password,
    create_access_token,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ---------------- SIGNUP ---------------- #

@router.post("/signup")
def signup(
    request: SignupRequest,
    db: Session = Depends(get_db)
):

    existing_user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered."
        )

    otp = str(random.randint(100000, 999999))

    new_user = User(
        
        name=request.name,
        email=request.email,

        password=hash_password(request.password),
        otp=otp,
        is_verified=False
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # For now return OTP in response
    # Later we'll send email
    send_otp_email(
        request.email,
        otp
    )

    return {
        "message": "Verification code sent to your email."
    }


# ---------------- VERIFY OTP ---------------- #

@router.post("/verify-otp")
def verify_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user.otp != request.otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    user.is_verified = True
    user.otp = None

    db.commit()

    token = create_access_token(
        {
            "sub": user.email
        }
    )

    return {
        "token": token,
        "user": {
            "name": user.name,
            "email": user.email
        }
    }


# ---------------- LOGIN ---------------- #

@router.post("/login")
def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not verify_password(
        request.password,
        user.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not user.is_verified:
        raise HTTPException(
            status_code=400,
            detail="Please verify your account first."
        )

    token = create_access_token(
        {
            "sub": user.email
        }
    )

    return {
        "token": token,
        "user": {
            "name": user.name,
            "email": user.email
        }
    }


# ---------------- RESEND OTP ---------------- #

@router.post("/resend-otp")
def resend_otp(
    request: ResendOTPRequest,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    otp = str(random.randint(100000, 999999))

    user.otp = otp

    db.commit()
    send_otp_email(
        request.email,
        otp
    )
    return {
        "message": "OTP sent successfully."
    }


# ---------------- FORGOT PASSWORD ---------------- #

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    otp = str(random.randint(100000, 999999))

    user.otp = otp

    db.commit()

    return {
        "message": "Reset OTP generated.",
        "otp": otp
    }


# ---------------- RESET PASSWORD ---------------- #

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    if user.otp != request.otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    user.password = hash_password(
        request.new_password
    )

    user.otp = None

    db.commit()

    return {
        "message": "Password reset successful."
    }
