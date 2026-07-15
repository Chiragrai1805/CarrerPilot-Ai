import fitz
import os
import json
from groq import Groq
from dotenv import load_dotenv
from skills import SKILLS

# --------------------------------------------------
# Gemini Setup
# --------------------------------------------------

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


# --------------------------------------------------
# Extract text from PDF
# --------------------------------------------------

def extract_text(pdf_path):
    text = ""

    pdf = fitz.open(pdf_path)

    for page in pdf:
        text += page.get_text()

    pdf.close()

    return text.lower()


# --------------------------------------------------
# Validate Resume
# --------------------------------------------------

def validate_resume(text):

    resume_sections = [
        "education",
        "skills",
        "experience",
        "projects",
        "internship",
        "certification",
        "summary",
        "objective"
    ]

    matches = 0

    text = text.lower()

    for section in resume_sections:
        if section in text:
            matches += 1

    word_count = len(text.split())

    if matches < 2:
        return False

    if word_count < 100:
        return False

    return True


# --------------------------------------------------
# Resume Analyzer
# --------------------------------------------------

def analyze_resume(text):

    # --------------------------
    # Detect Skills
    # --------------------------

    found_skills = []

    for skill in SKILLS:
        if skill.lower() in text:
            found_skills.append(skill)

    missing_skills = list(set(SKILLS) - set(found_skills))

    # --------------------------
    # Basic ATS Score
    # --------------------------

    ats_score = min(
        int((len(found_skills) / len(SKILLS)) * 100),
        100
    )

    keyword_score = ats_score

    strength_score = min(
        ats_score + 5,
        100
    )

    # --------------------------
    # AI Generated Suggestions
    # --------------------------

    try:

        prompt = f"""
You are an ATS Resume Expert.

Analyze this resume carefully.

Resume:

{text[:5000]}

Detected Skills:

{found_skills}

Missing Skills:

{missing_skills[:15]}

ATS Score:

{ats_score}

Generate ONLY valid JSON.

Example:

{{
    "suggestions":[
        "...",
        "...",
        "...",
        "...",
        "..."
    ]
}}

Rules:

- Give exactly 5 suggestions.
- Make every suggestion personalized.
- Do not repeat suggestions.
- Mention projects, skills, resume writing, ATS, achievements whenever appropriate.
- Output ONLY JSON.
- keep the suggestions short and concise, 1 sentence max.
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}]
        )
        result = response.choices[0].message.content.strip()

        result = result.replace("```json", "")
        result = result.replace("```", "")
        result = result.strip()

        suggestions = json.loads(result)["suggestions"]
    except Exception as e:
        print("Groq Suggestion Error:", e)
        suggestions = [
            "Add more technical projects related to your target role.",
            "Improve your professional summary with measurable achievements.",
            "Use action verbs to describe your experience.",
            "Include GitHub and LinkedIn profile links.",
            "Optimize your resume with role-specific keywords."
        ]

    # --------------------------
    # Final Response
    # --------------------------

    return {
        "ats_score": ats_score,
        "strength_score": strength_score,
        "keyword_score": keyword_score,
        "found_skills": found_skills,
        "missing_keywords": missing_skills[:10],
        "suggestions": suggestions
    }