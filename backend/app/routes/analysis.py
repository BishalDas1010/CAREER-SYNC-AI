import asyncio
import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pathlib import Path
from tempfile import TemporaryDirectory
from pydantic import BaseModel, Field
from typing import Literal
from uuid import uuid4
from datetime import datetime, timezone

from ..services.resume_reader import ResumeAnalysis
from ..services.LLM import get_llm


router = APIRouter()
logger = logging.getLogger(__name__)


class Metrics(BaseModel):
    atsMatchScore: int = Field(ge=0, le=100)
    matchingSkillsCount: int
    missingSkillsCount: int
    keywordCoverage: int = Field(ge=0, le=100)
    experienceMatch: int = Field(ge=0, le=100)
    resumeQuality: int = Field(ge=0, le=100)


class KeywordGap(BaseModel):
    requiredKeywords: list[str]
    foundKeywords: list[str]
    missingKeywords: list[str]
    coveragePercentage: int = Field(ge=0, le=100)


class ExperienceBreakdown(BaseModel):
    area: str
    requiredLevel: str
    candidateLevel: str
    status: Literal["matched", "partial", "gap"]
    note: str


class ExperienceGap(BaseModel):
    requiredExperience: str
    resumeExperience: str
    relevantMatchPercentage: int = Field(ge=0, le=100)
    insufficientAreas: list[str]
    breakdown: list[ExperienceBreakdown]


class UpskillItem(BaseModel):
    id: str
    skill: str
    priority: Literal["High", "Medium", "Low"]
    recommendedAction: str
    estimatedDuration: str


class AlternativeRole(BaseModel):
    id: str
    title: str
    matchPercentage: int = Field(ge=0, le=100)
    reason: str
    overlappingSkills: list[str]


class Recommendation(BaseModel):
    verdict: Literal["Shortlisted", "Not Shortlisted"]
    recommendationScore: float = Field(ge=0, le=100)
    summary: str
    reasons: list[str]
    candidateStrengths: list[str]
    areasRequiringImprovement: list[str]
    upskillPlan: list[UpskillItem]
    alternativeRoles: list[AlternativeRole]


# ---------------------------------------------------------------------------
# What the AI writes (small schema: only the analysis itself)
# ---------------------------------------------------------------------------
class ATSLLMOutput(BaseModel):
    matchLabel: Literal["Strong Match", "Good Match", "Needs Improvement"]
    matchSummary: str
    metrics: Metrics
    matchingSkills: list[str]
    missingSkills: list[str]
    keywordGap: KeywordGap
    experienceGap: ExperienceGap
    strengths: list[str]
    improvementSuggestions: list[str]
    recommendation: Recommendation


# ---------------------------------------------------------------------------
# What the frontend receives (AI output + backend metadata)
# ---------------------------------------------------------------------------
class ATSAnalysisResult(ATSLLMOutput):
    id: str = Field(default_factory=lambda: str(uuid4()))
    jobTitle: str
    companyName: str
    resumeFileName: str
    jobDescriptionFileName: str
    analyzedAt: str


MAX_RESUME_CHARS = 12000
MAX_JOB_CHARS = 8000
LLM_TIMEOUT_SECONDS = 90
ALLOWED_EXTENSIONS = {".pdf", ".txt", ".csv"}


def build_prompt(job_title: str, company_name: str, resume_text: str, job_text: str) -> str:
    return f"""
Analyze this resume against the job description.

RULES:
- Return every required field.
- Do not invent experience or skills. Only use skills that appear in the resume.
- All scores are numbers from 0 to 100.
- Do not claim a perfect match unless it is justified.
- Keep every text field SHORT (1 sentence, maximum 2).
- Maximum 8 items in each list.
- Maximum 3 items in breakdown, upskillPlan and alternativeRoles.
- Use simple ids like "upskill-1" and "alt-1".
- matchingSkillsCount must equal the length of matchingSkills.
- missingSkillsCount must equal the length of missingSkills.

Job Title: {job_title}
Company Name: {company_name}

RESUME:
{resume_text[:MAX_RESUME_CHARS]}

JOB DESCRIPTION:
{job_text[:MAX_JOB_CHARS]}
"""


@router.post("/analyze")
async def analyze_resume(
    resume_doc: UploadFile = File(...),
    job_description: UploadFile = File(...),
    job_title: str = Form(...),
    company_name: str = Form(...),
):
    # Validate file extensions
    resume_filename = resume_doc.filename or ""
    job_filename = job_description.filename or ""
    resume_extension = Path(resume_filename).suffix.lower()
    job_extension = Path(job_filename).suffix.lower()

    if resume_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Resume must be PDF, TXT, or CSV")

    if job_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Job description must be PDF, TXT, or CSV")

    # Read uploaded files
    try:
        resume_bytes = await resume_doc.read()
        job_bytes = await job_description.read()
    except Exception as exc:
        logger.exception("Could not read uploaded analysis files")
        raise HTTPException(
            status_code=400,
            detail="Could not read the uploaded files. Please upload them again.",
        ) from exc

    # Save temporarily and load documents
    try:
        with TemporaryDirectory() as temp_dir:
            resume_path = Path(temp_dir) / f"resume{resume_extension}"
            job_path = Path(temp_dir) / f"job_description{job_extension}"
            resume_path.write_bytes(resume_bytes)
            job_path.write_bytes(job_bytes)
            resume_documents = ResumeAnalysis(resume_path).document_loader()
            job_documents = ResumeAnalysis(job_path).document_loader()
            resume_text = "\n".join(doc.page_content for doc in resume_documents).strip()
            job_text = "\n".join(doc.page_content for doc in job_documents).strip()
    except Exception as exc:
        logger.exception("Could not extract text from uploaded analysis files")
        raise HTTPException(
            status_code=422,
            detail="Could not read one or both uploaded documents. Check that the files are valid.",
        ) from exc

    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="No text found in the resume. If it is a scanned PDF, upload a text-based PDF.",
        )
    if not job_text:
        raise HTTPException(status_code=400, detail="No text found in the job description.")

    try:
        prompt = build_prompt(job_title, company_name, resume_text, job_text)
        structured_llm = get_llm().with_structured_output(ATSLLMOutput)
    except RuntimeError as exc:
        logger.error("AI analysis is not configured: %s", exc)
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Could not prepare the AI analysis request")
        raise HTTPException(
            status_code=500,
            detail="Could not prepare the AI analysis request.",
        ) from exc

    # Try up to 2 times, because the AI sometimes returns broken JSON
    async def invoke_llm():
        last_error = None
        for attempt in range(2):
            try:
                return await structured_llm.ainvoke(prompt)
            except Exception as exc:
                last_error = exc
                logger.warning("AI analysis attempt %s failed", attempt + 1, exc_info=True)
        raise RuntimeError("AI analysis failed after two attempts") from last_error

    try:
        llm_result = await asyncio.wait_for(invoke_llm(), timeout=LLM_TIMEOUT_SECONDS)
    except asyncio.TimeoutError as exc:
        logger.exception("AI analysis timed out")
        raise HTTPException(
            status_code=504,
            detail="AI analysis timed out. Please try again.",
        ) from exc
    except RuntimeError as exc:
        logger.exception("AI analysis failed")
        raise HTTPException(
            status_code=502,
            detail="AI analysis failed. Please check the AI service configuration and try again.",
        ) from exc
    except Exception as exc:
        logger.exception("AI analysis request failed unexpectedly")
        raise HTTPException(
            status_code=502,
            detail="AI analysis failed. Please try again.",
        ) from exc

    if llm_result is None:
        raise HTTPException(status_code=502, detail="The AI service returned an empty analysis.")

    # Build the final response: AI analysis + metadata set by the backend
    try:
        final = ATSAnalysisResult(
            **llm_result.model_dump(),
            id=str(uuid4()),
            jobTitle=job_title,
            companyName=company_name,
            resumeFileName=resume_filename,
            jobDescriptionFileName=job_filename,
            analyzedAt=datetime.now(timezone.utc).isoformat(),
        )

        response = final.model_dump()
        response["recommendation"]["recommendationScore"] = round(
            response["recommendation"]["recommendationScore"]
        )
        return response
    except Exception as exc:
        logger.exception("Could not build the analysis response")
        raise HTTPException(
            status_code=502,
            detail="The AI service returned an invalid analysis response. Please try again.",
        ) from exc