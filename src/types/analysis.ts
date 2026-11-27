export type VerdictStatus = 'Shortlisted' | 'Not Shortlisted';

export type LearningPriority = 'High' | 'Medium' | 'Low';

export interface KeywordGapAnalysis {
  requiredKeywords: string[];
  foundKeywords: string[];
  missingKeywords: string[];
  coveragePercentage: number;
}

export interface ExperienceGapItem {
  area: string;
  requiredLevel: string;
  candidateLevel: string;
  status: 'matched' | 'partial' | 'gap';
  note: string;
}

export interface ExperienceGapAnalysis {
  requiredExperience: string;
  resumeExperience: string;
  relevantMatchPercentage: number;
  insufficientAreas: string[];
  breakdown: ExperienceGapItem[];
}

export interface UpskillPlanItem {
  id: string;
  skill: string;
  priority: LearningPriority;
  recommendedAction: string;
  estimatedDuration: string;
}

export interface AlternativeRoleSuggestion {
  id: string;
  title: string;
  matchPercentage: number;
  reason: string;
  overlappingSkills: string[];
}

export interface FinalAIRecommendation {
  verdict: VerdictStatus;
  recommendationScore: number;
  summary: string;
  reasons: string[];
  candidateStrengths: string[];
  areasRequiringImprovement: string[];
  upskillPlan: UpskillPlanItem[];
  alternativeRoles: AlternativeRoleSuggestion[];
}

export interface AnalysisMetrics {
  atsMatchScore: number;
  matchingSkillsCount: number;
  missingSkillsCount: number;
  keywordCoverage: number;
  experienceMatch: number;
  resumeQuality: number;
}

export interface ATSAnalysisResult {
  id: string;
  jobTitle: string;
  companyName: string;
  resumeFileName: string;
  jobDescriptionFileName: string;
  analyzedAt: string;
  matchLabel: 'Strong Match' | 'Good Match' | 'Needs Improvement';
  matchSummary: string;
  metrics: AnalysisMetrics;
  matchingSkills: string[];
  missingSkills: string[];
  keywordGap: KeywordGapAnalysis;
  experienceGap: ExperienceGapAnalysis;
  strengths: string[];
  improvementSuggestions: string[];
  recommendation: FinalAIRecommendation;
}

export interface HistoryAnalysisItem {
  id: string;
  jobTitle: string;
  companyName: string;
  resumeFileName: string;
  atsScore: number;
  analyzedDate: string;
  verdict: VerdictStatus;
  result: ATSAnalysisResult;
}
