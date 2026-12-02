export interface ResumeDocument {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  pageCountEstimate?: number;
}

export interface JobDescriptionDocument {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  content: string;
  uploadedAt: string;
}

export interface AnalysisUploadPayload {
  resume: ResumeDocument;
  jobDescription: JobDescriptionDocument;
  jobTitle: string;
  companyName: string;
  resumeFile: File;            // the real resume file the user picked
  jobDescriptionFile: File;    // the real job description file the user picked
}