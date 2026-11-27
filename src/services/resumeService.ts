import { JobDescriptionDocument, ResumeDocument } from '../types/resume';

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_TXT_SIZE_BYTES = 2 * 1024 * 1024;

/**
 * Resume & Job Description Document Service
 *
 * TODO: Replace client-side file metadata extraction with multipart FormData upload
 * to the Python FastAPI backend (e.g., POST /api/v1/documents/parse-pdf).
 */
export const resumeService = {
  validatePdfFile(file: File): string | null {
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return 'Please select a valid PDF file (.pdf) for your resume.';
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      return 'Resume PDF must be 10 MB or smaller.';
    }
    if (file.size === 0) {
      return 'The selected PDF file appears to be empty.';
    }
    return null;
  },

  validateTxtFile(file: File): string | null {
    const isTxt =
      file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
    if (!isTxt) {
      return 'Please upload a plain text (.txt) job description file.';
    }
    if (file.size > MAX_TXT_SIZE_BYTES) {
      return 'Job description TXT file must be 2 MB or smaller.';
    }
    if (file.size === 0) {
      return 'The selected job description file is empty.';
    }
    return null;
  },

  async parseResumeFile(file: File): Promise<ResumeDocument> {
    // TODO: Send PDF bytes to Python backend (pypdf / pdfplumber) for text extraction.
    return {
      id: `res-${Date.now()}`,
      fileName: file.name,
      fileSizeBytes: file.size,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pageCountEstimate: Math.max(1, Math.min(4, Math.round(file.size / 110000))),
    };
  },

  async parseJobDescriptionFile(file: File): Promise<JobDescriptionDocument> {
    const text = await file.text();
    // TODO: Forward parsed JD text to backend NLP keyword extractor.
    return {
      id: `jd-${Date.now()}`,
      fileName: file.name,
      fileSizeBytes: file.size,
      content: text.trim() || 'Job description loaded successfully.',
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  },

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  },
};
