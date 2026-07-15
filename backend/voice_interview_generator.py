import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def generate_voice_interview(voice_prompt):

    prompt = f"""
You are CareerPilot AI Interview Coach.

The user said:

"{voice_prompt}"
------------------------------------------------
YOUR JOB

1. Understand the interview role from the sentence.

Examples

"I want Java Backend Developer interview"

Role = Java Backend Developer

"I want AI Engineer interview"

Role = AI Engineer

"I want Spring Boot Developer interview"

Role = Spring Boot Developer

"I want Data Scientist interview"

Role = Data Scientist

"I want Flutter Developer interview"

Role = Flutter Developer

------------------------------------------------

IMPORTANT

Never convert every role into Software Engineer.

Keep the exact role.

------------------------------------------------

If the user never mentioned any role,

return

{{
"error":"Please tell me which role you want to practice."
}}
------------------------------------------------
Otherwise generate

5 HR Questions

5 Technical Questions

5 Domain Questions

5 DSA Questions

Questions should match THAT ROLE only.

Example

Java Developer

Technical →
Java
Collections
OOP
Spring Boot
JVM
Multithreading

NOT

Python
TensorFlow
Machine Learning

------------------------------------------------

Return ONLY JSON

{{
"role":"",
"hr":[
"",
"",
"",
"",
""
],
"technical":[
"",
"",
"",
"",
""
],
"domain":[
"",
"",
"",
"",
""
],
"dsa":[
"",
"",
"",
"",
""
]
}}

"""

    response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": prompt}]
   )
    result = response.choices[0].message.content.strip()
    result = result.replace("```json", "")
    result = result.replace("```", "")
    result = result.strip()

    return json.loads(result)