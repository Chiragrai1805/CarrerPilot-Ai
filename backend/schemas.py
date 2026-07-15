
from pydantic import BaseModel, EmailStr


# ---------------- SIGNUP ---------------- #

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


# ---------------- LOGIN ---------------- #

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------------- VERIFY OTP ---------------- #

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


# ---------------- RESEND OTP ---------------- #

class ResendOTPRequest(BaseModel):
    email: EmailStr


# ---------------- FORGOT PASSWORD ---------------- #

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


# ---------------- RESET PASSWORD ---------------- #

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str

