import { ATSAnalysisResult } from '../types/analysis';

export const DEFAULT_ATS_ANALYSIS: ATSAnalysisResult = {
  id: 'analysis-default-001',
  jobTitle: 'Full-Stack Software Engineer',
  companyName: 'LinearLabs Cloud',
  resumeFileName: 'Elena_Chen_Resume_2026.pdf',
  jobDescriptionFileName: 'LinearLabs_FullStack_JD.txt',
  analyzedAt: 'Nov 27, 2026 · 09:42 AM',
  matchLabel: 'Good Match',
  matchSummary:
    'Your resume matches many core backend and frontend requirements for this role, with clear opportunities to strengthen cloud infrastructure and system design signals.',
  metrics: {
    atsMatchScore: 78,
    matchingSkillsCount: 9,
    missingSkillsCount: 4,
    keywordCoverage: 74,
    experienceMatch: 81,
    resumeQuality: 88,
  },
  matchingSkills: [
    'Python',
    'React',
    'TypeScript',
    'REST APIs',
    'SQL',
    'Git',
    'FastAPI',
    'PostgreSQL',
    'Unit Testing',
  ],
  missingSkills: ['Docker', 'AWS', 'CI/CD', 'System Design'],
  keywordGap: {
    requiredKeywords: [
      'Python',
      'React',
      'TypeScript',
      'REST APIs',
      'SQL',
      'Git',
      'Docker',
      'AWS',
      'CI/CD',
      'System Design',
      'Microservices',
      'Observability',
    ],
    foundKeywords: [
      'Python',
      'React',
      'TypeScript',
      'REST APIs',
      'SQL',
      'Git',
      'Microservices',
    ],
    missingKeywords: ['Docker', 'AWS', 'CI/CD', 'System Design', 'Observability'],
    coveragePercentage: 74,
  },
  experienceGap: {
    requiredExperience: '3–5 years production full-stack & cloud deployment',
    resumeExperience: '3.2 years full-stack web & Python API engineering',
    relevantMatchPercentage: 81,
    insufficientAreas: [
      'Containerized deployment pipelines (Docker / ECS)',
      'Production AWS infrastructure ownership (IAM, S3, CloudWatch)',
      'High-scale distributed system design documentation',
    ],
    breakdown: [
      {
        area: 'Frontend Engineering (React & TypeScript)',
        requiredLevel: '3+ yrs',
        candidateLevel: '3.2 yrs',
        status: 'matched',
        note: 'Strong component architecture and state management alignment.',
      },
      {
        area: 'Backend & API Services (Python / REST / SQL)',
        requiredLevel: '3+ yrs',
        candidateLevel: '3.0 yrs',
        status: 'matched',
        note: 'Direct experience designing REST endpoints and relational schemas.',
      },
      {
        area: 'Cloud Infrastructure & DevOps (AWS / Docker / CI/CD)',
        requiredLevel: '2+ yrs',
        candidateLevel: '0.5 yrs',
        status: 'gap',
        note: 'Resume mentions local tooling but lacks production cloud deployment metrics.',
      },
      {
        area: 'System Architecture & Scalability',
        requiredLevel: '2+ yrs',
        candidateLevel: '1.2 yrs',
        status: 'partial',
        note: 'Add throughput numbers, caching strategies, and latency benchmarks.',
      },
    ],
  },
  strengths: [
    'Strong technical skill alignment across Python, React, TypeScript, and SQL.',
    'Relevant project experience building production REST APIs and interactive dashboards.',
    'Good use of core engineering keywords with clear section hierarchy.',
    'Clear education background and consistent chronological career progression.',
  ],
  improvementSuggestions: [
    'Add missing technical skills (Docker, AWS, CI/CD) where you have hands-on lab or staging exposure.',
    'Improve project descriptions with measurable results such as latency reductions or deployment frequency.',
    'Highlight relevant experience with distributed systems, caching, or API rate limiting.',
    'Optimize resume keywords for the job description by mirroring exact phrasing like "CI/CD pipelines" and "System Design".',
  ],
  recommendation: {
    verdict: 'Shortlisted',
    recommendationScore: 78,
    summary:
      'Recommended for technical recruiter screening. Core software engineering fundamentals are strong; addressing cloud DevOps gaps before the hiring manager round will significantly boost offer conversion.',
    reasons: [
      'Meets primary Python, React, and SQL stack requirements with 3+ years of applicable engineering experience.',
      'Resume formatting parses cleanly through standard ATS extractors with 88% structural quality.',
      'Only 4 non-blocking infrastructure gaps remain (Docker, AWS, CI/CD, System Design).',
    ],
    candidateStrengths: [
      'Full-stack fluency in TypeScript/React and Python/SQL',
      'Clean, scannable resume structure with high ATS parseability',
      'Proven REST API integration and database modeling background',
    ],
    areasRequiringImprovement: [
      'Quantify business and performance outcomes on recent engineering projects',
      'Demonstrate production containerization and cloud deployment familiarity',
      'Include explicit system design trade-offs in senior-track project bullets',
    ],
    upskillPlan: [
      {
        id: 'upskill-1',
        skill: 'Docker & Containerization',
        priority: 'High',
        recommendedAction:
          'Containerize an existing Python + React project with multi-stage Dockerfiles and Docker Compose.',
        estimatedDuration: '1–2 weeks',
      },
      {
        id: 'upskill-2',
        skill: 'AWS Core Services (EC2, S3, RDS, IAM)',
        priority: 'High',
        recommendedAction:
          'Deploy a production-ready REST API to AWS ECS or App Runner with automated health checks.',
        estimatedDuration: '2–3 weeks',
      },
      {
        id: 'upskill-3',
        skill: 'CI/CD Workflows (GitHub Actions)',
        priority: 'Medium',
        recommendedAction:
          'Add automated lint, unit test, and container build pipelines on pull requests.',
        estimatedDuration: '4–5 days',
      },
      {
        id: 'upskill-4',
        skill: 'System Design Fundamentals',
        priority: 'Medium',
        recommendedAction:
          'Document caching, rate limiting, and horizontal scaling architecture for your flagship project.',
        estimatedDuration: '2 weeks',
      },
    ],
    alternativeRoles: [
      {
        id: 'alt-1',
        title: 'Frontend Platform Engineer (React / TypeScript)',
        matchPercentage: 89,
        reason: 'Your React, TypeScript, and API integration depth fits product UI teams immediately.',
        overlappingSkills: ['React', 'TypeScript', 'REST APIs', 'Git'],
      },
      {
        id: 'alt-2',
        title: 'Python Backend Application Developer',
        matchPercentage: 85,
        reason: 'Strong Python, FastAPI, and SQL alignment without heavy DevOps prerequisites.',
        overlappingSkills: ['Python', 'FastAPI', 'SQL', 'PostgreSQL', 'REST APIs'],
      },
      {
        id: 'alt-3',
        title: 'Product Engineer',
        matchPercentage: 83,
        reason: 'Balanced full-stack delivery profile ideal for fast-moving product squads.',
        overlappingSkills: ['React', 'Python', 'SQL', 'Git'],
      },
    ],
  },
};

export const SAMPLE_RESUME_TEXT = {
  fileName: 'Elena_Chen_Resume_2026.pdf',
  fileSizeBytes: 248320,
};

export const SAMPLE_JD_TEXT = `Role: Full-Stack Software Engineer
Company: LinearLabs Cloud

We are seeking a Full-Stack Software Engineer with 3-5 years of experience building scalable web applications.

Required Skills & Qualifications:
- Strong proficiency in Python, React, TypeScript, and REST APIs
- Experience with SQL databases (PostgreSQL) and Git version control
- Hands-on familiarity with Docker, AWS cloud services, and CI/CD pipelines
- Solid understanding of System Design, microservices, and observability best practices
- Track record of shipping reliable software with measurable user and performance impact`;
