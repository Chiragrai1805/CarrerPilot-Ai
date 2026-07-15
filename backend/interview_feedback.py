import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def evaluate_answer(question: str, answer: str):

    prompt = f"""
You are a Senior FAANG Interviewer.

Evaluate the candidate's answer.

Question:
{question}

Candidate Answer:
{answer}

Return ONLY JSON.

Format:

{{
    "overall_score":85,
    "communication":80,
    "technical":75,
    "confidence":90,
    "grammar":88,
    "star":70,

    "strengths":[
        "...",
        "...",
        "..."
    ],

    "improvements":[
        "...",
        "...",
        "..."
    ]
}}

Return ONLY JSON.
"""

    response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": prompt}]
    )
    result = response.choices[0].message.content.strip()
    
    text = text.replace("```json", "")
    text = text.replace("```", "")

    return json.loads(text)