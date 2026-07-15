import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def generate_aptitude(category: str, topic: str) -> dict:
    """
    Generates 10 MCQ questions for given category and topic using Gemini.
    Returns dict with 'questions' key containing list of question objects.
    """

    prompt = f"""
You are an expert exam question setter for placement aptitude tests.

Category: {category}
Topic: {topic}

Generate exactly 10 multiple-choice questions on this topic, matching the
difficulty level of real company placement tests (TCS, Infosys, Accenture, Amazon OA).

Rules:
- Each question must have exactly 4 options.
- Only one option is correct.
- Include a short, clear explanation for the correct answer.
- Questions should vary in difficulty (easy, medium, hard) across the set.
- Do NOT repeat the same question pattern.

Return ONLY valid JSON in this exact structure, no extra text, no markdown:

{{
  "questions": [
    {{
      "question": "string",
      "options": ["option1", "option2", "option3", "option4"],
      "correct_answer": "option text that matches one of the options exactly",
      "explanation": "string"
    }}
  ]
}}
"""

    try:
        response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}]
)
        text = response.choices[0].message.content

        # Clean markdown code fences if present
        text = text.replace("```json", "").replace("```", "").strip()

        data = json.loads(text)

        # Basic validation
        if "questions" not in data or not isinstance(data["questions"], list):
            raise ValueError("Invalid response structure from Gemini")

        return data

    except json.JSONDecodeError as e:
        print(f"[aptitude_generator] JSON parse error: {e}")
        print(f"[aptitude_generator] Raw text: {text[:500]}")
        return _fallback_questions(category, topic)

    except Exception as e:
        print(f"[aptitude_generator] Gemini error: {e}")
        return _fallback_questions(category, topic)


def _fallback_questions(category: str, topic: str) -> dict:
    """Returns generic placeholder questions if Gemini fails (quota/network issues)."""
    return {
        "questions": [
            {
                "question": f"Sample {topic} question {i+1} (AI generation temporarily unavailable — please retry).",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": "Option A",
                "explanation": "This is a fallback question. Please try generating again once the AI service is available."
            }
            for i in range(10)
        ]
    }