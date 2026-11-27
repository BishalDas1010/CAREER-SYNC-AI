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
}
