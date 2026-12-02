import { useState } from 'react';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { DocumentDropzone } from '../components/analyzer/DocumentDropzone';
import { SAMPLE_JD_TEXT } from '../data/mockAnalysis';
import { ToastVariant } from '../hooks/useToast';
import { analysisService } from '../services/analysisService';
import { resumeService } from '../services/resumeService';
import { ATSAnalysisResult } from '../types/analysis';
import { JobDescriptionDocument, ResumeDocument } from '../types/resume';

interface AnalyzerPageProps {
  onAnalysisComplete: (result: ATSAnalysisResult) => void;
  onShowToast: (message: string, variant?: ToastVariant) => void;
}

const ANALYSIS_STEPS = [
  'Extracting text and sections from resume...',
  'Parsing job description requirements and keywords...',
  'Calculating ATS skill & experience alignment...',
  'Generating AI recommendation and upskill plan...',
];

// Real text used when the user clicks "Use sample PDF".
// The backend needs a real file, so we turn this text into a File object.
const SAMPLE_RESUME_FILE_TEXT = `Elena Chen
Full-Stack Software Engineer

SUMMARY
Full-stack engineer with 3 years of experience building web apps and Python APIs.

SKILLS
Python, React, TypeScript, JavaScript, REST APIs, SQL, PostgreSQL, Git, FastAPI

EXPERIENCE
Software Engineer, Nova Systems (2023 - Present)
- Built React and TypeScript dashboards used by 5,000+ users.
- Designed REST APIs with Python and FastAPI backed by PostgreSQL.
- Reduced API response time by 35% with query optimization.

Junior Developer, BrightApps (2021 - 2023)
- Developed frontend features in React and maintained SQL databases.

EDUCATION
B.Tech in Computer Science
`;

export function AnalyzerPage({
  onAnalysisComplete,
  onShowToast,
}: AnalyzerPageProps) {
  const [resume, setResume] = useState<ResumeDocument | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeProgress, setResumeProgress] = useState(0);
  const [resumeError, setResumeError] = useState<string | null>(null);

  const [jobDescription, setJobDescription] = useState<JobDescriptionDocument | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdProgress, setJdProgress] = useState(0);
  const [jdError, setJdError] = useState<string | null>(null);

  const [jobTitle, setJobTitle] = useState('Full-Stack Software Engineer');
  const [companyName, setCompanyName] = useState('LinearLabs Cloud');
  const [formErrors, setFormErrors] = useState<{
    jobTitle?: string;
    companyName?: string;
  }>({});

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  const simulateProgress = (setter: (val: number) => void) => {
    setter(25);
    window.setTimeout(() => setter(65), 110);
    window.setTimeout(() => setter(100), 240);
  };

  const handleSelectResume = async (file: File) => {
    const validationErr = resumeService.validatePdfFile(file);
    if (validationErr) {
      setResumeError(validationErr);
      onShowToast(validationErr, 'error');
      return;
    }
    setResumeError(null);
    const parsed = await resumeService.parseResumeFile(file);
    setResume(parsed);
    setResumeFile(file); // keep the real file for the backend
    simulateProgress(setResumeProgress);
    onShowToast(`Loaded ${parsed.fileName}`, 'success');
  };

  const handleLoadSampleResume = () => {
    setResumeError(null);
    setResume({
      id: `res-sample-${Date.now()}`,
      fileName: 'sample_resume.txt',
      fileSizeBytes: new Blob([SAMPLE_RESUME_FILE_TEXT]).size,
      uploadedAt: 'Just now',
      pageCountEstimate: 2,
    });
    setResumeFile(
      new File([SAMPLE_RESUME_FILE_TEXT], 'sample_resume.txt', { type: 'text/plain' }),
    );
    simulateProgress(setResumeProgress);
    onShowToast('Sample resume loaded', 'info');
  };

  const handleSelectJobDescription = async (file: File) => {
    const validationErr = resumeService.validateTxtFile(file);
    if (validationErr) {
      setJdError(validationErr);
      onShowToast(validationErr, 'error');
      return;
    }
    setJdError(null);
    const parsed = await resumeService.parseJobDescriptionFile(file);
    setJobDescription(parsed);
    setJdFile(file); // keep the real file for the backend
    simulateProgress(setJdProgress);
    onShowToast(`Loaded ${parsed.fileName}`, 'success');
  };

  const handleLoadSampleJD = () => {
    setJdError(null);
    setJobDescription({
      id: `jd-sample-${Date.now()}`,
      fileName: 'LinearLabs_FullStack_JD.txt',
      fileSizeBytes: new Blob([SAMPLE_JD_TEXT]).size,
      content: SAMPLE_JD_TEXT,
      uploadedAt: 'Just now',
    });
    setJdFile(
      new File([SAMPLE_JD_TEXT], 'LinearLabs_FullStack_JD.txt', { type: 'text/plain' }),
    );
    simulateProgress(setJdProgress);
    onShowToast('Sample TXT job description loaded', 'info');
  };

  const handleAnalyze = async () => {
    const nextErrors: { jobTitle?: string; companyName?: string } = {};
    if (!resume || !resumeFile) {
      setResumeError('Please upload a resume before analyzing.');
    }
    if (!jobDescription || !jdFile) {
      setJdError('Please upload a TXT job description before analyzing.');
    }
    if (!jobTitle.trim()) {
      nextErrors.jobTitle = 'Job title is required.';
    }
    if (!companyName.trim()) {
      nextErrors.companyName = 'Company name is required.';
    }
    setFormErrors(nextErrors);

    if (
      !resume ||
      !jobDescription ||
      !resumeFile ||
      !jdFile ||
      nextErrors.jobTitle ||
      nextErrors.companyName
    ) {
      onShowToast('Please upload both documents and fill in the role details.', 'warning');
      return;
    }

    setIsAnalyzing(true);
    setLoadingStepIndex(0);

    // Real AI takes 10-30 seconds, so move the steps slowly
    const interval = window.setInterval(() => {
      setLoadingStepIndex((prev) =>
        prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 4000);

    try {
      const result = await analysisService.runATSAnalysis({
        resume,
        jobDescription,
        jobTitle,
        companyName,
        resumeFile,
        jobDescriptionFile: jdFile,
      });
      window.clearInterval(interval);
      setIsAnalyzing(false);
      onAnalysisComplete(result);
      onShowToast(`ATS analysis ready for ${jobTitle}`, 'success');
    } catch (err) {
      window.clearInterval(interval);
      setIsAnalyzing(false);
      const message =
        err instanceof Error ? err.message : 'Could not complete analysis. Please try again.';
      onShowToast(message, 'error');
    }
  };

  const readinessItems = [
    { label: 'Resume PDF', done: Boolean(resume) },
    { label: 'Job Description TXT', done: Boolean(jobDescription) },
    { label: 'Target Role Details', done: Boolean(jobTitle.trim() && companyName.trim()) },
  ];

  return (
    <div className="stack-lg">
      <div>
        <h1 style={{ fontSize: 'clamp(1.35rem, 2.3vw, 1.7rem)', fontWeight: 700 }}>
          ATS Resume Analyzer
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>
          Upload your resume PDF and target job description TXT to evaluate ATS compatibility.
        </p>
      </div>

      {/* Step Readiness Strip */}
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px 24px',
        }}
      >
        {readinessItems.map((step, index) => (
          <div
            key={step.label}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13.5,
              fontWeight: step.done ? 600 : 500,
              color: step.done ? 'var(--success)' : 'var(--text-secondary)',
            }}
          >
            {step.done ? (
              <CheckCircle2 size={16} />
            ) : (
              <span
                className="mono-nums"
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  border: '1px solid var(--border-strong)',
                  fontSize: 11.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {index + 1}
              </span>
            )}
            <span>{step.label}</span>
          </div>
        ))}
      </div>

      {/* Two Document Upload Sections */}
      <div className="two-col-grid">
        <DocumentDropzone
          title="1. Upload Resume (PDF)"
          subtitle="Select or drag your latest resume document"
          accept=".pdf,application/pdf"
          acceptHint="PDF format · Max 10 MB"
          selectedFileName={resume?.fileName}
          selectedFileSize={resume?.fileSizeBytes}
          uploadProgress={resumeProgress}
          error={resumeError}
          onSelectFile={handleSelectResume}
          onRemoveFile={() => {
            setResume(null);
            setResumeFile(null);
            setResumeProgress(0);
            setResumeError(null);
          }}
          onLoadSample={handleLoadSampleResume}
          sampleLabel="Use sample resume"
        />

        <DocumentDropzone
          title="2. Job Description (TXT)"
          subtitle="Upload the target job posting as a plain text file"
          accept=".txt,text/plain"
          acceptHint="TXT format · Max 2 MB"
          selectedFileName={jobDescription?.fileName}
          selectedFileSize={jobDescription?.fileSizeBytes}
          uploadProgress={jdProgress}
          previewText={jobDescription?.content}
          error={jdError}
          onSelectFile={handleSelectJobDescription}
          onRemoveFile={() => {
            setJobDescription(null);
            setJdFile(null);
            setJdProgress(0);
            setJdError(null);
          }}
          onLoadSample={handleLoadSampleJD}
          sampleLabel="Use sample JD"
        />
      </div>

      {/* Role Details Form */}
      <div className="card stack-md">
        <div>
          <h3 className="section-title">3. Target Role Details</h3>
          <p className="section-sub">
            Used to calibrate seniority expectations and save this report to your history.
          </p>
        </div>

        <div className="two-col-grid">
          <div>
            <label htmlFor="job-title-input" className="field-label">
              Job Title
            </label>
            <input
              id="job-title-input"
              type="text"
              className={`input-control${formErrors.jobTitle ? ' input-error' : ''}`}
              placeholder="e.g. Full-Stack Software Engineer"
              value={jobTitle}
              onChange={(e) => {
                setJobTitle(e.target.value);
                if (formErrors.jobTitle) setFormErrors((p) => ({ ...p, jobTitle: undefined }));
              }}
            />
            {formErrors.jobTitle && <div className="error-text">{formErrors.jobTitle}</div>}
          </div>

          <div>
            <label htmlFor="company-name-input" className="field-label">
              Company Name
            </label>
            <input
              id="company-name-input"
              type="text"
              className={`input-control${formErrors.companyName ? ' input-error' : ''}`}
              placeholder="e.g. LinearLabs Cloud"
              value={companyName}
              onChange={(e) => {
                setCompanyName(e.target.value);
                if (formErrors.companyName) {
                  setFormErrors((p) => ({ ...p, companyName: undefined }));
                }
              }}
            />
            {formErrors.companyName && (
              <div className="error-text">{formErrors.companyName}</div>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 6,
          }}
        >
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Your files are sent securely to the analysis server
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            style={{ minWidth: 190 }}
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={17} className="spin-slow" />
                Analyzing Resume...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Analyze Resume
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading Progress State */}
      {isAnalyzing && (
        <div
          className="card stack-sm"
          role="status"
          aria-live="polite"
          style={{ borderColor: 'var(--primary)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Loader2 size={18} color="var(--primary)" className="spin-slow" />
            <span style={{ fontWeight: 600, fontSize: 14.5 }}>
              Running Career-Sync-AI ATS Evaluation
            </span>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            {ANALYSIS_STEPS[loadingStepIndex]}
          </p>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${((loadingStepIndex + 1) / ANALYSIS_STEPS.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}