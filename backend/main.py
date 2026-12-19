
from fastapi import FastAPI, UploadFile, File, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from groq import Groq
from PyPDF2 import PdfReader
from io import BytesIO
from datetime import datetime
from database import db, career_profiles_collection
import os
import json
import re
import traceback

try:
    from json_repair import repair_json
except ImportError:
    repair_json = None


# ==============================
# CONFIGURATION
# ==============================

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing in the backend .env file.")

MODEL_NAME = "openai/gpt-oss-120b"

client = Groq(api_key=GROQ_API_KEY)

app = FastAPI(
    title="AI Career Copilot API",
    description="AI-powered career development backend",
    version="1.3"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "https://ai-career-copilot-self.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==============================
# HOME
# ==============================

@app.get("/")
def home():
    return {
        "message": "AI Career Copilot Backend is running",
        "model": MODEL_NAME
    }


# ==============================
# GROQ AI FUNCTION
# ==============================

def ask_groq(prompt, temperature=0.3, max_completion_tokens=None):

    options = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": "You are a precise assistant. Follow the requested output format exactly."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": temperature
    }

    if max_completion_tokens is not None:
        options["max_completion_tokens"] = max_completion_tokens

    response = client.chat.completions.create(**options)

    answer = response.choices[0].message.content

    if not answer:
        raise RuntimeError("The AI service returned an empty response.")

    return answer


# ==============================
# JSON PARSER
# ==============================

def parse_json_response(text):

    if not isinstance(text, str) or not text.strip():
        raise RuntimeError("The AI service returned an empty response.")

    cleaned = text.strip()

    cleaned = re.sub(
        r"^```(?:json)?\s*",
        "",
        cleaned,
        flags=re.IGNORECASE
    )

    cleaned = re.sub(r"\s*```$", "", cleaned).strip()

    candidates = [cleaned]

    start = cleaned.find("{")
    end = cleaned.rfind("}")

    if start >= 0 and end > start:
        candidates.append(cleaned[start:end + 1])

    for candidate in candidates:

        try:
            parsed = json.loads(candidate)

            if isinstance(parsed, dict):
                return parsed

        except (json.JSONDecodeError, TypeError):
            pass

    if repair_json is not None:

        for candidate in candidates:

            try:
                repaired = repair_json(candidate)

                parsed = (
                    json.loads(repaired)
                    if isinstance(repaired, str)
                    else repaired
                )

                if isinstance(parsed, dict):
                    return parsed

            except Exception:
                pass

    print("========== INVALID GROQ RESPONSE ==========")
    print(text[:12000])
    print("===========================================")

    raise RuntimeError(
        "The AI service did not return valid JSON. Please retry and check the backend terminal."
    )


# ==============================
# REQUEST HELPERS
# ==============================

async def get_request_data(request: Request):

    content_type = request.headers.get(
        "content-type", ""
    ).lower()

    if "application/json" in content_type:

        try:
            body = await request.json()

            return body if isinstance(body, dict) else {}

        except Exception:
            return {}

    try:
        return await request.form()

    except Exception:
        return {}


def get_value(data, *names, default=""):

    for name in names:

        try:
            value = data.get(name)

        except AttributeError:
            value = None

        if value is not None and value != "":

            if isinstance(value, str):

                if value.strip():
                    return value.strip()

            else:
                return value

    return default


# ==============================
# RESUME TEXT EXTRACTION
# ==============================

def extract_resume_text(file, content):

    filename = (
        getattr(file, "filename", "") or ""
    ).lower()

    if not filename.endswith((".pdf", ".txt")):
        raise ValueError(
            "Unsupported file type. Upload a PDF or TXT resume."
        )

    if not content:
        raise ValueError("The uploaded resume is empty.")

    if len(content) > 10 * 1024 * 1024:
        raise ValueError(
            "Resume file is too large. Maximum size is 10 MB."
        )

    try:

        if filename.endswith(".pdf"):

            pdf = PdfReader(BytesIO(content))

            if pdf.is_encrypted:
                raise ValueError(
                    "The PDF is password-protected. Upload an unlocked PDF."
                )

            parts = [
                page.extract_text() or ""
                for page in pdf.pages
            ]

            resume_text = "\n".join(parts)

        else:

            resume_text = content.decode(
                "utf-8",
                errors="ignore"
            )

    except ValueError:
        raise

    except Exception as error:

        raise ValueError(
            f"Unable to read resume: {error}"
        ) from error

    resume_text = " ".join(resume_text.split())

    if not resume_text:

        raise ValueError(
            "No readable text was found. For scanned PDFs, use an OCR-readable PDF or TXT file."
        )

    return resume_text


# ==============================
# ERROR RESPONSE
# ==============================

def error_response(error, status_code=500):

    return JSONResponse(
        status_code=status_code,
        content={"error": str(error)}
    )


# ==============================
# JSON PROMPT
# ==============================

def make_json_prompt(instructions, schema):

    return f"""{instructions}

OUTPUT REQUIREMENTS:
- Return exactly one valid JSON object.
- Use double quotes for every JSON key and string value.
- Do not add Markdown fences or text before or after the JSON.
- Escape special characters and newlines inside JSON strings.
- Follow this JSON structure:

{schema}
"""


# ==============================
# 1. RESUME ANALYZER
# ==============================

@app.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)):

    try:

        resume_text = extract_resume_text(
            file,
            await file.read()
        )

        prompt = make_json_prompt(
            f"""
You are an expert ATS resume analyzer.
Analyze this resume without inventing qualifications:

{resume_text}
""",
            '''{
                "resume_score": 0,
                "summary": "short professional summary",
                "strengths": ["strength 1"],
                "weaknesses": ["weakness 1"],
                "skills": ["skill 1"],
                "missing_skills": ["skill 1"],
                "ats_feedback": ["feedback 1"],
                "recommendations": ["recommendation 1"]
            }'''
        )

        result = parse_json_response(
            ask_groq(prompt)
        )

        result["file_name"] = file.filename or "resume"

        return result

    except ValueError as error:
        return error_response(error, 400)

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 2. RESUME REWRITER
# ==============================

@app.post("/rewrite")
async def rewrite_resume(file: UploadFile = File(...)):

    try:

        resume_text = extract_resume_text(
            file,
            await file.read()
        )

        prompt = make_json_prompt(
            "Rewrite this resume to be ATS-friendly, professional, concise and achievement-oriented. Do not invent experience, degrees, skills or achievements.\nRESUME:\n" + resume_text,
            '''{
                "professional_summary": "...",
                "rewritten_resume": "...",
                "improvements": ["..."],
                "ats_keywords": ["..."]
            }'''
        )

        result = parse_json_response(
            ask_groq(prompt, temperature=0.4)
        )

        result["file_name"] = file.filename or "resume"

        return result

    except ValueError as error:
        return error_response(error, 400)

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 3. INTERVIEW PREPARATION
# ==============================

@app.post("/interview")
async def interview_questions(
    role: str = Form(...),
    experience: str = Form("Fresher"),
    skills: str = Form("")
):

    try:

        prompt = make_json_prompt(
            f"""
You are an expert interviewer.

Generate exactly 10 interview questions,
including technical, HR, behavioral and scenario-based questions.

Role: {role}
Experience: {experience}
Skills: {skills}
""",
            '''{
                "role": "job role",
                "questions": [
                    {
                        "question": "...",
                        "category": "Technical",
                        "difficulty": "Easy",
                        "answer": "...",
                        "tips": "..."
                    }
                ]
            }'''
        )

        return parse_json_response(
            ask_groq(prompt)
        )

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 4. COVER LETTER
# ==============================

@app.post("/cover-letter")
async def cover_letter(
    name: str = Form(...),
    role: str = Form(...),
    company: str = Form(...),
    skills: str = Form(""),
    experience: str = Form("")
):

    try:

        prompt = make_json_prompt(
            f"""
Write a professional personalized IT/software job cover letter.
Do not invent details.

Candidate: {name}
Role: {role}
Company: {company}
Skills: {skills}
Experience: {experience}
""",
            '''{
                "cover_letter": "...",
                "subject": "Application for the role"
            }'''
        )

        return parse_json_response(
            ask_groq(prompt, temperature=0.5)
        )

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 5. CAREER ROADMAP
# ==============================

@app.post("/roadmap")
async def learning_roadmap(request: Request):

    try:

        data = await get_request_data(request)

        career_goal = get_value(
            data,
            "career_goal",
            "target_role",
            "role",
            "job_role",
            "careerGoal",
            "goal"
        )

        current_skills = get_value(
            data,
            "current_skills",
            "skills",
            "user_skills",
            "currentSkills"
        )

        experience = get_value(
            data,
            "experience",
            "experience_level",
            "experienceLevel",
            default="Fresher"
        )

        if not career_goal:

            return error_response(
                "Please provide career_goal, target_role or role.",
                400
            )

        prompt = make_json_prompt(
            f"""
Create a personalized 5-phase learning roadmap
from fundamentals to advanced projects.

Career goal: {career_goal}
Current skills: {current_skills or 'Not provided'}
Experience: {experience}

Give realistic learning resources by name.
""",
            '''{
                "career_goal": "...",
                "estimated_duration": "...",
                "roadmap": [
                    {
                        "phase": 1,
                        "title": "...",
                        "duration": "...",
                        "skills": ["..."],
                        "topics": ["..."],
                        "projects": ["..."],
                        "resources": ["..."]
                    }
                ]
            }'''
        )

        return parse_json_response(
            ask_groq(prompt)
        )

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 6. CODING ASSISTANT BATCH
# ==============================

def generate_coding_batch(
    resume_text,
    job_description,
    difficulty,
    batch_size,
    first_number
):

    schema = '''{
        "questions": [
            {
                "title": "Question title",
                "difficulty": "Easy, Medium or Hard",
                "company": "General",
                "frequency": "Common Interview Topic",
                "time": "Expected solving time",
                "topics": ["Arrays", "Strings"],
                "problem": "Complete problem statement",
                "hint": "Helpful hint",
                "approach": "Step-by-step approach",
                "complexity": "Time: O(n), Space: O(1)",
                "solution": "Complete Java 8 solution as a string"
            }
        ]
    }'''

    last_error = None

    for attempt in range(3):

        prompt = make_json_prompt(
            f"""
You are an expert coding interview question generator.

Generate EXACTLY {batch_size} different coding interview questions,
numbered {first_number} through {first_number + batch_size - 1}.

Difficulty: {difficulty}

Personalize using the resume and job description.

Every solution must be complete, compilable, beginner-friendly Java 8 code.

Do not invent company attribution; use General if unknown.

Do not repeat a problem or merely change its title.

Include a clear problem, hint, step-by-step approach,
complexity and Java 8 solution for every question.

Keep each solution reasonably concise.

The questions array MUST contain exactly {batch_size} objects.

RESUME:
{resume_text[:9000]}

JOB DESCRIPTION:
{job_description[:5000] if job_description else 'Not provided'}

DIFFICULTY: {difficulty}

BATCH: {first_number} to {first_number + batch_size - 1}
""",
            schema
        )

        try:

            parsed = parse_json_response(
                ask_groq(
                    prompt,
                    temperature=0.2,
                    max_completion_tokens=8192
                )
            )

            questions = parsed.get("questions", [])

            if isinstance(questions, list):

                questions = [
                    q for q in questions
                    if isinstance(q, dict)
                ]

                if len(questions) >= batch_size:
                    return questions[:batch_size]

                last_error = (
                    f"The AI returned {len(questions)} "
                    f"of {batch_size} questions in this batch."
                )

            else:

                last_error = "The AI returned an invalid questions list."

        except Exception as error:

            last_error = str(error)

    raise RuntimeError(
        f"Could not generate the complete requested question batch. {last_error}"
    )


# ==============================
# 7. CODING ASSISTANT
# ==============================

@app.post("/coding")
async def coding_assistant(request: Request):

    try:

        data = await get_request_data(request)

        resume_file = get_value(
            data,
            "file",
            "resume",
            "resume_file",
            default=None
        )

        job_description = str(
            get_value(
                data,
                "job_description",
                "jobDescription",
                "description",
                default=""
            )
        )

        difficulty = str(
            get_value(
                data,
                "difficulty",
                "level",
                default="Medium"
            )
        ).strip().title()

        count_value = get_value(
            data,
            "number_of_questions",
            "numberOfQuestions",
            "count",
            default=5
        )

        try:
            number_of_questions = int(count_value)

        except (TypeError, ValueError):

            return error_response(
                "number_of_questions must be a whole number.",
                400
            )

        if not 1 <= number_of_questions <= 50:

            return error_response(
                "Number of questions must be between 1 and 50.",
                400
            )

        if difficulty not in ["Easy", "Medium", "Hard"]:

            return error_response(
                "Difficulty must be Easy, Medium or Hard.",
                400
            )

        if resume_file is None or not hasattr(resume_file, "read"):

            return error_response(
                "Please upload your resume using the 'file' field.",
                400
            )

        resume_text = extract_resume_text(
            resume_file,
            await resume_file.read()
        )

        all_questions = []

        batch_size = 5

        for start in range(1, number_of_questions + 1, batch_size):

            current_batch_size = min(
                batch_size,
                number_of_questions - start + 1
            )

            batch = generate_coding_batch(
                resume_text,
                job_description,
                difficulty,
                current_batch_size,
                start
            )

            all_questions.extend(batch)

        cleaned_questions = []

        for question in all_questions:

            question.setdefault("title", "Coding Question")
            question.setdefault("difficulty", difficulty)
            question.setdefault("company", "General")
            question.setdefault("frequency", "Common Interview Topic")
            question.setdefault("time", "Not specified")
            question.setdefault("topics", [])
            question.setdefault("problem", "")
            question.setdefault("hint", "")
            question.setdefault("approach", "")
            question.setdefault("complexity", "Not specified")
            question.setdefault("solution", "")

            cleaned_questions.append(question)

        if len(cleaned_questions) != number_of_questions:

            raise RuntimeError(
                f"Expected {number_of_questions} questions "
                f"but generated {len(cleaned_questions)}. Please try again."
            )

        return {
            "requested_count": number_of_questions,
            "generated_count": len(cleaned_questions),
            "questions": cleaned_questions
        }

    except ValueError as error:
        return error_response(error, 400)

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 8. JOB RECOMMENDATION
# ==============================

@app.post("/jobs")
async def recommend_jobs(request: Request):

    try:

        data = await get_request_data(request)

        # Accept uploaded resume or manually entered skills/role.

        resume_file = get_value(
            data,
            "file",
            "resume",
            "resume_file",
            default=None
        )

        skills = get_value(
            data,
            "skills",
            "current_skills",
            "user_skills",
            "currentSkills"
        )

        role = get_value(
            data,
            "role",
            "target_role",
            "job_role",
            "career_goal",
            "targetRole"
        )

        location = get_value(
            data,
            "location",
            "preferred_location",
            "preferredLocation"
        )

        experience = get_value(
            data,
            "experience",
            "experience_level",
            "experienceLevel",
            default="Fresher"
        )

        resume_text = ""

        # Extract resume text when file is uploaded.

        if resume_file is not None and hasattr(resume_file, "read"):

            resume_text = extract_resume_text(
                resume_file,
                await resume_file.read()
            )

        # Check whether any candidate information exists.

        if not resume_text and not skills and not role:

            return error_response(
                "Please upload a readable resume or provide skills or a target role.",
                400
            )

        prompt = make_json_prompt(
            f"""
You are an expert AI career advisor.

Analyze the candidate's resume and recommend exactly 8
suitable job roles.

IMPORTANT:
- Do not claim these are currently open vacancies.
- Match percentage must be between 0 and 100.
- Use Indian salary ranges in LPA.
- Do not invent candidate qualifications.
- Recommend jobs based on actual resume skills.
- Give a clear reason for every recommendation.
- Return the exact JSON properties requested.

RESUME:
{resume_text[:10000] if resume_text else 'Not provided'}

SKILLS:
{skills or 'Infer from resume if available'}

PREFERRED ROLE:
{role or 'Suggest suitable roles based on the resume'}

LOCATION:
{location or 'Not specified'}

EXPERIENCE:
{experience}
""",
            '''{
                "jobs": [
                    {
                        "title": "Java Developer",
                        "match": "85%",
                        "salary": "₹4-6 LPA",
                        "reason": "Matches the candidate's skills",
                        "skills": ["Java", "SQL", "OOP"]
                    }
                ]
            }'''
        )

        result = parse_json_response(
            ask_groq(prompt, temperature=0.3)
        )

        jobs = result.get(
            "jobs",
            result.get("recommendations", [])
        )

        if not isinstance(jobs, list):
            raise RuntimeError(
                "The AI returned an invalid jobs list."
            )

        normalized_jobs = []

        for job in jobs:

            if not isinstance(job, dict):
                continue

            match = job.get(
                "match",
                job.get("match_percentage", 0)
            )

            if isinstance(match, (int, float)):
                match = f"{match}%"

            normalized_jobs.append({
                "title": job.get(
                    "title",
                    job.get("job_title", "Recommended Role")
                ),
                "match": str(match),
                "salary": job.get(
                    "salary",
                    "Not specified"
                ),
                "reason": job.get(
                    "reason",
                    "Matches your profile"
                ),
                "skills": job.get(
                    "skills",
                    job.get("required_skills", [])
                )
            })

        if not normalized_jobs:

            raise RuntimeError(
                "No job recommendations were generated. Please try again."
            )

        return {
            "jobs": normalized_jobs
        }

    except ValueError as error:

        return error_response(error, 400)

    except Exception as error:

        traceback.print_exc()
        return error_response(error)


# ==============================
# SKILL GAP ANALYSIS
# ==============================

@app.post("/skill-gap")
async def skill_gap(
    file: UploadFile = File(...),
    job_description: str = Form(...)
):

    try:
        resume_text = extract_resume_text(
            file,
            await file.read()
        )

        if not job_description.strip():
            return error_response(
                "Please enter a job description.",
                400
            )

        prompt = make_json_prompt(
            f"""
Analyze the candidate's resume against the job description.

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}

Identify:
1. Matching skills
2. Missing skills
3. Recommended skills to learn
4. Overall readiness percentage

Do not invent candidate skills.
""",
            '''{
                "matching_skills": ["Java", "Python"],
                "missing_skills": ["Docker", "AWS"],
                "recommended_skills": ["Docker", "AWS"],
                "overall_readiness": 75,
                "recommendations": ["Learn Docker"]
            }'''
        )

        return parse_json_response(
            ask_groq(prompt)
        )

    except ValueError as error:
        return error_response(error, 400)

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 10. ANALYTICS
# ==============================

@app.post("/analytics")
async def analytics(user_id: str = Form("default")):
    try:
        # Check MongoDB collection
        if career_profiles_collection is None:
            raise Exception("Career profiles collection is not initialized")

        # Get profile count
        profile_count = career_profiles_collection.count_documents(
            {"user_id": user_id}
        )

        return {
            "resume_score": 0,
            "job_match": 0,
            "interview_prepared": 0,
            "coding_completed": 0,
            "roadmap_progress": 0,
            "applications": 0,
            "profile_count": profile_count,
            "message": "Analytics API connected successfully"
        }

    except Exception as error:
        traceback.print_exc()
        return error_response(error)


# ==============================
# 11. MONGODB TEST
# ==============================

@app.get("/mongo-test")
def mongo_test():

    try:

        result = db.command("ping")

        return {
            "message": "MongoDB connected successfully",
            "result": result
        }

    except Exception as error:

        traceback.print_exc()
        return error_response(error)


# ==============================
# 12. CAREER PROFILE
# ==============================

@app.post("/career-profile")
async def create_career_profile(
    name: str = Form(...),
    email: str = Form(...),
    target_role: str = Form(""),
    skills: str = Form(""),
    experience: str = Form("Fresher"),
    user_id: str = Form("default")
):

    try:

        profile = {
            "user_id": user_id,
            "name": name,
            "email": email,
            "target_role": target_role,
            "skills": skills,
            "experience": experience,
            "created_at": datetime.utcnow()
        }

        result = career_profiles_collection.insert_one(profile)

        return {
            "message": "Career profile created successfully",
            "profile_id": str(result.inserted_id)
        }

    except Exception as error:

        traceback.print_exc()
        return error_response(error)


# ==============================
# RUN SERVER
# ==============================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )
