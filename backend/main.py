from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
from carrer_coach import carrer_coach
from database import engine
from models import Base
from interview_feedback import evaluate_answer
from roadmap_generator import generate_roadmap
from analyzer import extract_text, analyze_resume, validate_resume
from skill_gap import analyze_skill_gap
from voice_interview_generator import generate_voice_interview
from aptitude_generator import generate_aptitude
from project_generator import generate_projects
from auth import router as auth_router

app = FastAPI()

# ── CORS — must be registered BEFORE routers ─────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── DB + routers ──────────────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)
app.include_router(auth_router)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# Resume Upload
@app.post("/upload-resume")
async def upload_resume(file: UploadFile):
    file_path = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    text = extract_text(file_path)
    if not validate_resume(text):
        return {"success": False, "message": "Uploaded file does not appear to be a valid resume."}
    result = analyze_resume(text)
    return {"success": True, "data": result}


# Skill Gap
class SkillGapRequest(BaseModel):
    skills: list[str]
    role:   str

@app.post("/skill-gap")
async def skill_gap(request: SkillGapRequest):
    print("ROLE:", request.role)
    print("SKILLS:", request.skills)
    result = analyze_skill_gap(request.skills, request.role)
    return result


# Roadmap
class RoadmapRequest(BaseModel):
    role:            str
    current_skills:  list
    missing_skills:  list
    ats_score:       int
    strength_score:  int

@app.post("/roadmap")
async def roadmap(request: RoadmapRequest):
    result = generate_roadmap(
        request.role, request.current_skills,
        request.missing_skills, request.ats_score, request.strength_score
    )
    return {"roadmap": result}


# Voice Interview
class VoiceInterviewRequest(BaseModel):
    voice_prompt: str

@app.post("/voice-interview")
async def voice_interview(request: VoiceInterviewRequest):
    try:
        result = generate_voice_interview(request.voice_prompt)
        return result
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail=str(e))


# Aptitude
class AptitudeRequest(BaseModel):
    category: str
    topic:    str

@app.post("/aptitude")
async def aptitude(request: AptitudeRequest):
    try:
        result = generate_aptitude(request.category, request.topic)
        return result
    except Exception as e:
        print(f"Aptitude error: {e}") 
        raise HTTPException(status_code=500, detail=str(e))  

# Projects
class ProjectRequest(BaseModel):    
    role:           str
    current_skills: list[str]
    missing_skills: list[str]

@app.post("/projects")
async def projects(request: ProjectRequest):
    try:
        result = generate_projects(
            role=request.role,
            current_skills=request.current_skills,
            missing_skills=request.missing_skills,
        )
        return result
    except Exception as e:
        print(f"Projects error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Interview Feedback
class InterviewFeedbackRequest(BaseModel):
    question: str
    answer:   str

@app.post("/interview-feedback")
async def interview_feedback(request: InterviewFeedbackRequest):
    try:
        result = evaluate_answer(request.question, request.answer)
        return result
    except Exception as e:
        print("Interview Feedback Error:", e)
        raise HTTPException(status_code=500, detail=str(e))


# Career Coach
class CoachRequest(BaseModel):
    query: str

@app.post("/career-coach")
async def coach(request: CoachRequest):
    try:
        result = carrer_coach(request.query)
        return result
    except Exception as e:
        print("Career Coach Error:", e)
        raise HTTPException(status_code=500, detail=str(e))
    

# Add these routes to your existing main.py

from fastapi import Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import SessionLocal

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ── Profile Models ────────────────────────────────────────────────────────────
class ProfileRequest(BaseModel):
    user_id:         int
    name:            Optional[str] = None
    college:         Optional[str] = None
    branch:          Optional[str] = None
    current_year:    Optional[str] = None
    cgpa:            Optional[float] = None
    leetcode_solved: Optional[int] = None
    career_path:     Optional[str] = None
    skills:          Optional[str] = None
    experience:      Optional[str] = None

# ── GET profile ───────────────────────────────────────────────────────────────
@app.get("/profile/{user_id}")
async def get_profile(user_id: int, db: Session = Depends(get_db)):
    from models import UserProfile
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        return {"success": False, "data": None}
    return {
        "success": True,
        "data": {
            "name":            profile.name,
            "college":         profile.college,
            "branch":          profile.branch,
            "current_year":    profile.current_year,
            "cgpa":            profile.cgpa,
            "leetcode_solved": profile.leetcode_solved,
            "career_path":     profile.career_path,
            "skills":          profile.skills,
            "experience":      profile.experience,
        }
    }

# ── SAVE profile ──────────────────────────────────────────────────────────────
@app.post("/profile")
async def save_profile(request: ProfileRequest, db: Session = Depends(get_db)):
    from models import UserProfile
    profile = db.query(UserProfile).filter(UserProfile.user_id == request.user_id).first()
    data = request.dict(exclude={"user_id"}, exclude_none=True)
    if profile:
        for key, value in data.items():
            setattr(profile, key, value)
    else:
        profile = UserProfile(user_id=request.user_id, **data)
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return {"success": True, "message": "Profile saved successfully"}

# Add this to your main.py

import subprocess
import tempfile
import os
import time

class CompileRequest(BaseModel):
    code:     str
    language: str
    version:  str
    stdin:    str = ""

@app.post("/compile")
async def compile_code(request: CompileRequest):
    code     = request.code
    language = request.language
    stdin    = request.stdin

    try:
        start = time.time()

        # ── Python ────────────────────────────────────────────────────────────
        if language == "python3":
            with tempfile.NamedTemporaryFile(suffix=".py", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            result = subprocess.run(
                ["python", fname],
                input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname)

        # ── JavaScript ────────────────────────────────────────────────────────
        elif language == "nodejs":
            with tempfile.NamedTemporaryFile(suffix=".js", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            result = subprocess.run(
                ["node", fname],
                input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname)

        # ── C ─────────────────────────────────────────────────────────────────
        elif language == "c":
            with tempfile.NamedTemporaryFile(suffix=".c", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            out_file = fname.replace(".c", "")
            subprocess.run(["gcc", fname, "-o", out_file], check=True, timeout=15)
            result = subprocess.run(
                [out_file], input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname); os.unlink(out_file)

        # ── C++ ───────────────────────────────────────────────────────────────
        elif language == "cpp17":
            with tempfile.NamedTemporaryFile(suffix=".cpp", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            out_file = fname.replace(".cpp", "")
            subprocess.run(["g++", "-std=c++17", fname, "-o", out_file], check=True, timeout=15)
            result = subprocess.run(
                [out_file], input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname); os.unlink(out_file)

        # ── Java ──────────────────────────────────────────────────────────────
        elif language == "java":
            with tempfile.NamedTemporaryFile(suffix=".java", delete=False,
                                             mode="w", prefix="Main") as f:
                f.write(code); fname = f.name
            dir_name = os.path.dirname(fname)
            subprocess.run(["javac", fname], check=True, timeout=15)
            result = subprocess.run(
                ["java", "-cp", dir_name, "Main"],
                input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname)

        # ── Go ────────────────────────────────────────────────────────────────
        elif language == "go":
            with tempfile.NamedTemporaryFile(suffix=".go", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            result = subprocess.run(
                ["go", "run", fname],
                input=stdin, capture_output=True, text=True, timeout=15
            )
            os.unlink(fname)

        # ── Rust ──────────────────────────────────────────────────────────────
        elif language == "rust":
            with tempfile.NamedTemporaryFile(suffix=".rs", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            out_file = fname.replace(".rs", "")
            subprocess.run(["rustc", fname, "-o", out_file], check=True, timeout=30)
            result = subprocess.run(
                [out_file], input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname); os.unlink(out_file)

        # ── Kotlin ────────────────────────────────────────────────────────────
        elif language == "kotlin":
            with tempfile.NamedTemporaryFile(suffix=".kt", delete=False, mode="w") as f:
                f.write(code); fname = f.name
            out_file = fname.replace(".kt", ".jar")
            subprocess.run(["kotlinc", fname, "-include-runtime", "-d", out_file],
                          check=True, timeout=30)
            result = subprocess.run(
                ["java", "-jar", out_file],
                input=stdin, capture_output=True, text=True, timeout=10
            )
            os.unlink(fname); os.unlink(out_file)

        else:
            return {"output": "", "error": f"Language {language} not supported",
                    "status": "Error", "time": "N/A", "memory": "N/A"}

        elapsed = f"{time.time() - start:.2f}s"
        is_error = result.returncode != 0

        return {
            "output": result.stdout,
            "error":  result.stderr,
            "status": "Error" if is_error else "Accepted",
            "time":   elapsed,
            "memory": "N/A",
        }

    except subprocess.TimeoutExpired:
        return {"output": "", "error": "Time limit exceeded (10s)",
                "status": "TLE", "time": "10s+", "memory": "N/A"}
    except subprocess.CalledProcessError as e:
        return {"output": "", "error": e.stderr or str(e),
                "status": "Compilation Error", "time": "N/A", "memory": "N/A"}
    except Exception as e:
        return {"output": "", "error": str(e),
                "status": "Error", "time": "N/A", "memory": "N/A"}