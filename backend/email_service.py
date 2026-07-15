import os
import smtplib

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

EMAIL_ADDRESS = os.getenv("EMAIL_ADDRESS")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
SMTP_SERVER = os.getenv("SMTP_SERVER")
SMTP_PORT = int(os.getenv("SMTP_PORT"))


def send_otp_email(receiver_email: str, otp: str):

    message = EmailMessage()

    message["Subject"] = "CareerPilot AI - Email Verification"
    message["From"] = EMAIL_ADDRESS
    message["To"] = receiver_email

    message.set_content(f"""
Hello,

Welcome to CareerPilot AI!

Your verification code is:

{otp}

This OTP is valid for 10 minutes.

If you didn't create an account, simply ignore this email.

Regards,
CareerPilot AI Team
""")

    try:
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:

            server.starttls()

            server.login(
                EMAIL_ADDRESS,
                EMAIL_PASSWORD
            )

            server.send_message(message)

            print("Email sent successfully.")

    except Exception as e:
        print("Email Error:", e)