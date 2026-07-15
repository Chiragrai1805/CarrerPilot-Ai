import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))



def generate_projects(role: str, current_skills: list, missing_skills: list) -> dict:
    """
    Generates 6 personalized project ideas based on target role and skill gap.
    Returns dict with 'projects' key containing list of project objects.
    """

    prompt = f"""
You are a senior technical mentor helping a student build a strong portfolio
for placement interviews.

Target Role: {role}
Current Skills: {current_skills}
Missing Skills: {missing_skills}

Generate exactly 6 project ideas that:
- Help the student practice and demonstrate the MISSING skills primarily
- Are realistic to build in 1-3 weeks
- Vary in difficulty (2 beginner, 2 intermediate, 2 advanced)
- Are relevant to real-world {role} job responsibilities
- Would stand out on a resume/portfolio

Return ONLY valid JSON in this exact structure, no extra text, no markdown:

{{
  "projects": [
    {{
      "title": "string",
      "description": "2-3 sentence description of what the project does",
      "difficulty": "Beginner | Intermediate | Advanced",
      "duration": "e.g. 1 week, 2 weeks",
      "tech_stack": ["tech1", "tech2", "tech3"],
      "skills_practiced": ["skill1", "skill2"],
      "key_features": ["feature1", "feature2", "feature3"]
    }}
  ]
}}
"""

    try:
        response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": prompt}]
       )
        result = response.choices[0].message.content.strip()

        result = result.replace("```json", "").replace("```", "").strip()

        data = json.loads(result)

        if "projects" not in data or not isinstance(data["projects"], list):
            raise ValueError("Invalid response structure from Gemini")

        return data

    except json.JSONDecodeError as e:
        print(f"[project_generator] JSON parse error: {e}")
        return _fallback_projects(role, missing_skills)

    except Exception as e:
        print(f"[project_generator] Gemini error: {e}")
        return _fallback_projects(role, missing_skills)


def _fallback_projects(role: str, missing_skills: list) -> dict:
    """Returns generic placeholder projects if Gemini fails (quota/network issues)."""
    skill = missing_skills[0] if missing_skills else "core"
    difficulties = ["Beginner", "Beginner", "Intermediate", "Intermediate", "Advanced", "Advanced"]
    return {
        "projects": [
            {
                "title": f"{role} Practice Project {i+1}",
                "description": f"A hands-on project to practice {skill} and other {role} skills (AI generation temporarily unavailable, please retry).",
                "difficulty": difficulties[i],
                "duration": "1-2 weeks",
                "tech_stack": missing_skills[:3] if missing_skills else ["Python"],
                "skills_practiced": missing_skills[:2] if missing_skills else ["Problem Solving"],
                "key_features": ["Core functionality", "Clean architecture", "Documentation"]
            }
            for i in range(6)
        ]
    }