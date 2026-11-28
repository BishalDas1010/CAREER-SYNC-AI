from langchain_community.embeddings import HuggingFaceEmbeddings
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pathlib import Path
from tempfile import TemporaryDirectory
from pydantic import BaseModel, Field
from typing import Literal
from uuid import uuid4
from datetime import datetime, timezone
#from langchain_chroma import Chroma
from app.services.resume_reader import ResumeAnalysis
from app.services.LLM import LLM


router = APIRouter()


class Metrics(BaseModel):
    atsMatchScore: int
    matchingSkillsCount: int
    missingSkillsCount: int
    keywordCoverage: int
    experienceMatch: int
    resumeQuality: int


class KeywordGap(BaseModel):
    requiredKeywords: list[str]
    foundKeywords: list[str]
    missingKeywords: list[str]
    coveragePercentage: int


class ExperienceBreakdown(BaseModel):
    area: str
    requiredLevel: str
    candidateLevel: str
    status: Literal["matched", "partial", "gap"]
    note: str


class ExperienceGap(BaseModel):
    requiredExperience: str
    resumeExperience: str
    relevantMatchPercentage: int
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
    matchPercentage: int
    reason: str
    overlappingSkills: list[str]


class Recommendation(BaseModel):
    verdict: Literal["Shortlisted", "Not Shortlisted"]
    recommendationScore: float
    summary: str
    reasons: list[str]
    candidateStrengths: list[str]
    areasRequiringImprovement: list[str]
    upskillPlan: list[UpskillItem]
    alternativeRoles: list[AlternativeRole]


class ATSAnalysisResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    jobTitle: str
    companyName: str
    resumeFileName: str
    jobDescriptionFileName: str
    analyzedAt: str
    matchLabel: Literal[
        "Strong Match",
        "Good Match",
        "Needs Improvement"
    ]
    matchSummary: str
    metrics: Metrics
    matchingSkills: list[str]
    missingSkills: list[str]
    keywordGap: KeywordGap
    experienceGap: ExperienceGap
    strengths: list[str]
    improvementSuggestions: list[str]
    recommendation: Recommendation


@router.post("/analyze")
async def analyze_resume(
    resume_doc: UploadFile = File(...),
    job_description: UploadFile = File(...),
    job_title: str = Form(...),
    company_name: str = Form(...)
):
    # Validate file extensions
    resume_extension = Path(resume_doc.filename).suffix.lower()
    job_extension = Path(job_description.filename).suffix.lower()

    allowed_extensions = {".pdf", ".txt", ".csv"}

    if resume_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Resume must be PDF, TXT, or CSV"
        )

    if job_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Job description must be PDF, TXT, or CSV"
        )

    # Read uploaded files
    resume_bytes = await resume_doc.read()
    job_bytes = await job_description.read()

    # Save temporarily and load documents
    with TemporaryDirectory() as temp_dir:

        resume_path = Path(temp_dir) / f"resume{resume_extension}"
        job_path = Path(temp_dir) / f"job_description{job_extension}"

        resume_path.write_bytes(resume_bytes)
        job_path.write_bytes(job_bytes)

        # Create loader services
        resume = ResumeAnalysis(resume_path)
        job = ResumeAnalysis(job_path)

        # Detect file types
        resume_type = resume.get_loader_type()
        job_type = job.get_loader_type()

        # Load documents
        resume_documents = resume.document_loader()
        job_documents = job.document_loader()

        # Split documents into chunks
        resume_chunks = resume.chunking(resume_documents)
        job_chunks = job.chunking(job_documents)

        #vactore store 
        # try:
        #     embadding =HuggingFaceEmbeddings(
        #         model_name = "",
        #         model_kwargs = {"device":"cuda"}
        #     )
        # except Exception:
        #     print("cuda is not ableable so done prosessing using the cpu")
        #     embadding = HuggingFaceEmbeddings(
        #         model_name = "",
        #         model_kwargs = {"device":"cpu"}
        #     )
        #create vactor store
       # vactor_store = 
        # Extract text from documents
        resume_text = "\n".join(
            doc.page_content for doc in resume_documents
        )

        job_text = "\n".join(
            doc.page_content for doc in job_documents
        )

        # Structured LLM output
        structured_llm = LLM.with_structured_output(
            ATSAnalysisResult
        )

        result = structured_llm.invoke(
            f"""
            Analyze this resume against the job description.

            IMPORTANT:
            - Return all required fields.
            - recommendationScore must be a number between 0 and 100.
            - Do not invent experience or skills.
            - Only identify skills supported by the resume.
            - Provide realistic matching and missing skills.
            - Do not claim a perfect match unless justified.
            - Generate unique IDs for upskillPlan and alternativeRoles.

            Job Title:
            {job_title}

            Company Name:
            {company_name}

            Resume:
            {resume_text}

            Job Description:
            {job_text}

            Return an ATS analysis with matching skills,
            missing skills, experience gaps, recommendations,
            and alternative roles.
            """
        )

        # Convert result to dictionary
        response = result.model_dump()

        # Ensure ID exists
        response["id"] = response.get("id") or str(uuid4())

        # Ensure recommendation score is an integer
        response["recommendation"]["recommendationScore"] = round(
            response["recommendation"]["recommendationScore"]
        )

        # Set metadata from backend
        response["jobTitle"] = job_title
        response["companyName"] = company_name
        response["resumeFileName"] = resume_doc.filename
        response["jobDescriptionFileName"] = job_description.filename
        response["analyzedAt"] = datetime.now(
            timezone.utc
        ).isoformat()

        return response
