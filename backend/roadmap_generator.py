import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_roadmap(role, current_skills, missing_skills, ats_score, strength_score):

    prompt = f"""
You are an expert Career Mentor.

Target Role: {role}
Current Skills: {current_skills}
Missing Skills: {missing_skills}
ATS Score: {ats_score}
Strength Score: {strength_score}

Generate a 6 month personalized learning roadmap.

Return ONLY valid JSON array. No explanation. No markdown.

Format:

[
  {{
    "month": "Month 1",
    "topics": ["Topic 1", "Topic 2", "Topic 3"],
    "project": "Build a specific project description here",
    "hours_per_week": 20,
    "milestone": "What the student should achieve by end of this month"
  }},
  {{
    "month": "Month 2",
    "topics": ["Topic 4", "Topic 5"],
    "project": "Build another specific project",
    "hours_per_week": 25,
    "milestone": "Milestone for month 2"
  }}
]

Rules:
- Return exactly 6 months
- topics must be an array of strings
- project must be a single string describing a hands-on project
- hours_per_week must be a number between 10 and 40
- milestone must be a single string describing what is achieved
- Output ONLY the JSON array, nothing else
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}]
    )

    result = response.choices[0].message.content.strip()

    print("===== GROQ RESPONSE =====")
    print(result)

    result = result.replace("```json", "")
    result = result.replace("```", "")
    result = result.strip()

    return json.loads(result)