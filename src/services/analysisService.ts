// import { DEFAULT_ATS_ANALYSIS } from '../data/mockAnalysis';
// import { ATSAnalysisResult } from '../types/analysis';
// import { AnalysisUploadPayload } from '../types/resume';

// const API_BASE_URL =  import.meta.env.VITE_API_BASE_URL;;

// /**
//  * ATS Resume Analysis Service
//  *
//  * TODO: Replace mock computation with HTTP POST to the Python FastAPI ATS engine
//  * (e.g., POST /api/v1/analyze) returning the `ATSAnalysisResult` contract.
//  */
// const COMMON_TECH_SKILLS = [
//   'Python',
//   'React',
//   'TypeScript',
//   'JavaScript',
//   'REST APIs',
//   'SQL',
//   'PostgreSQL',
//   'Git',
//   'Docker',
//   'AWS',
//   'CI/CD',
//   'System Design',
//   'Kubernetes',
//   'FastAPI',
//   'Microservices',
//   'Observability',
//   'GraphQL',
//   'Redis',
// ];

// export const analysisService = {
//   async runATSAnalysis(payload: AnalysisUploadPayload): Promise<ATSAnalysisResult> {
//     // Simulated processing delay for realistic frontend UX
//     await new Promise((resolve) => setTimeout(resolve, 1500));

//     // TODO: Send FormData (resume PDF + job description TXT + jobTitle + companyName) to backend.
//     const jdLower = payload.jobDescription.content.toLowerCase();
//     const detectedInJd = COMMON_TECH_SKILLS.filter((skill) =>
//       jdLower.includes(skill.toLowerCase()),
//     );

//     const requiredKeywords =
//       detectedInJd.length >= 4
//         ? detectedInJd
//         : DEFAULT_ATS_ANALYSIS.keywordGap.requiredKeywords;

//     // Deterministic split simulating realistic ATS skill alignment from uploaded JD
//     const matchingSkills = requiredKeywords.filter(
//       (skill) => !['Docker', 'AWS', 'CI/CD', 'System Design', 'Kubernetes', 'Observability'].includes(skill),
//     );
//     const missingSkills = requiredKeywords.filter((skill) => !matchingSkills.includes(skill));

//     const safeMatching =
//       matchingSkills.length > 0 ? matchingSkills : DEFAULT_ATS_ANALYSIS.matchingSkills;
//     const safeMissing =
//       missingSkills.length > 0 ? missingSkills : DEFAULT_ATS_ANALYSIS.missingSkills;

//     const total = safeMatching.length + safeMissing.length;
//     const keywordCoverage = Math.round((safeMatching.length / Math.max(1, total)) * 100);
//     const atsMatchScore = Math.min(94, Math.max(58, Math.round(keywordCoverage * 0.72 + 25)));
//     const experienceMatch = Math.min(92, Math.max(60, atsMatchScore + 3));
//     const resumeQuality = 88;

//     const isShortlisted = atsMatchScore >= 70;
//     const matchLabel =
//       atsMatchScore >= 85
//         ? 'Strong Match'
//         : atsMatchScore >= 70
//           ? 'Good Match'
//           : 'Needs Improvement';

//     return {
//       ...DEFAULT_ATS_ANALYSIS,
//       id: `analysis-${Date.now()}`,
//       jobTitle: payload.jobTitle.trim(),
//       companyName: payload.companyName.trim(),
//       resumeFileName: payload.resume.fileName,
//       jobDescriptionFileName: payload.jobDescription.fileName,
//       analyzedAt: new Date().toLocaleDateString('en-US', {
//         month: 'short',
//         day: 'numeric',
//         year: 'numeric',
//       }) +
//         ' · ' +
//         new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
//       matchLabel,
//       matchSummary: isShortlisted
//         ? `Your resume aligns well with ${payload.companyName.trim()}'s ${payload.jobTitle.trim()} requirements, with ${safeMissing.length} targeted skill gaps to address.`
//         : `Your resume covers core fundamentals for ${payload.jobTitle.trim()}, though several required keywords are missing or underrepresented.`,
//       metrics: {
//         atsMatchScore,
//         matchingSkillsCount: safeMatching.length,
//         missingSkillsCount: safeMissing.length,
//         keywordCoverage,
//         experienceMatch,
//         resumeQuality,
//       },
//       matchingSkills: safeMatching,
//       missingSkills: safeMissing,
//       keywordGap: {
//         requiredKeywords,
//         foundKeywords: safeMatching,
//         missingKeywords: safeMissing,
//         coveragePercentage: keywordCoverage,
//       },
//       recommendation: {
//         ...DEFAULT_ATS_ANALYSIS.recommendation,
//         verdict: isShortlisted ? 'Shortlisted' : 'Not Shortlisted',
//         recommendationScore: atsMatchScore,
//         summary: isShortlisted
//           ? `Recommended for recruiter screening at ${payload.companyName.trim()}. Closing the ${safeMissing.slice(0, 3).join(', ')} gaps will further strengthen technical interview readiness.`
//           : `Currently below the shortlist threshold for ${payload.companyName.trim()}. Prioritize adding ${safeMissing.slice(0, 3).join(', ')} evidence and measurable project metrics before re-applying.`,
//       },
//     };
//   },
// };
import { ATSAnalysisResult } from '../types/analysis';
import { AnalysisUploadPayload } from '../types/resume';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

function formatAnalyzedAt(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const date = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${date} · ${time}`;
}

export const analysisService = {
  async runATSAnalysis(payload: AnalysisUploadPayload): Promise<ATSAnalysisResult> {
    const endpoint = `${API_BASE_URL}/api/v1/analyze`;
    const resumeFileIsFile = payload.resumeFile instanceof File;
    const jobDescriptionFileIsFile = payload.jobDescriptionFile instanceof File;

    console.log('Analysis upload files:', {
      resumeFile: payload.resumeFile,
      resumeFileIsFile,
      jobDescriptionFile: payload.jobDescriptionFile,
      jobDescriptionFileIsFile,
    });

    if (!resumeFileIsFile || !jobDescriptionFileIsFile) {
      throw new Error('Resume and job description uploads must be valid files.');
    }

    const formData = new FormData();
    formData.append('resume_doc', payload.resumeFile);
    formData.append('job_description', payload.jobDescriptionFile);
    formData.append('job_title', payload.jobTitle.trim());
    formData.append('company_name', payload.companyName.trim());

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }
      throw new Error(
        `Cannot reach the server at ${endpoint}. Check that the backend is running.`,
      );
    }

    if (!response.ok) {
      let message = `Analysis failed (${response.status})`;
      try {
        const errorBody: unknown = await response.json();
        if (
          typeof errorBody === 'object' &&
          errorBody !== null &&
          'detail' in errorBody &&
          typeof errorBody.detail === 'string'
        ) {
          message = errorBody.detail;
        }
      } catch (error) {
        message = `Analysis failed (${response.status}): the server returned an invalid error response.`;
      }
      throw new Error(message);
    }

    const data: ATSAnalysisResult = await response.json();
    return { ...data, analyzedAt: formatAnalyzedAt(data.analyzedAt) };
  },
};