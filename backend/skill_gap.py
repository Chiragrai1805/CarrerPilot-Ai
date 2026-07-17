import json
import os

# ✅ Absolute path use karo
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROLES_PATH = os.path.join(BASE_DIR, "roles.json")

with open(ROLES_PATH, "r") as f:
    ROLE_SKILLS = json.load(f)


def analyze_skill_gap(user_skills, target_role):

    required_skills = ROLE_SKILLS.get(target_role, [])

    if not required_skills:
        # ✅ Debug ke liye available roles print karo
        print(f"Role '{target_role}' not found. Available: {list(ROLE_SKILLS.keys())}")
        return {
            "role": target_role,
            "match_score": 0,
            "current_skills": [],
            "required_skills": [],
            "missing_skills": [],
        }
    
    # ✅ Lowercase normalize karke match karo
    user_lower = [s.lower().strip() for s in user_skills]
    matched = []
    missing = []
    for skill in required_skills:
        skill_lower = skill.lower().strip()
        found = any(
            skill_lower in u or u in skill_lower
            for u in user_lower
        )
        if found:
            matched.append(skill)
        else:
            missing.append(skill)
    score = int((len(matched) / len(required_skills)) * 100)
    return {
        "role": target_role,
        "match_score": score,
        "current_skills": matched,
        "required_skills": required_skills,
        "missing_skills": missing,
    }      