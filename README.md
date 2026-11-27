# Career-Sync-AI — Frontend Architecture & Backend Integration Guide

This document explains how the **Career-Sync-AI** frontend works and provides the exact API contract and integration steps for connecting your Python FastAPI (and LangGraph / LLM) backend.

---

## 1. How the Frontend Works

The application is a **frontend-only React + TypeScript + Vite** SPA designed for both Android mobile viewports (bottom navigation bar) and desktop browsers (collapsible sidebar).

### State & Screen Flow (`src/App.tsx`)

All global UI state currently lives in `src/App.tsx`:

1. **Authentication Gate (`isAuthenticated`)**
   - When `false`, `AuthPage` renders (`Sign In`, `Create Account`, `Forgot Password`, and `Continue with Demo Account`).
   - Submitting calls `authService.signIn()` / `authService.signUp()`, updates the user's `name` and `email`, and unlocks the workspace.
   - Confirming **Log Out** in `ProfilePage` calls `authService.signOut()` and returns to `AuthPage`.

2. **Main Workspace Screens**
   - **Home (`src/pages/HomePage.tsx`)**: Hero CTA (`Analyze My Resume`), overview KPI cards (`OverviewCards`), clickable recent analyses, career insights, and recent activity.
   - **Analyze (`src/pages/AnalyzerPage.tsx`)**:
     - Validates and reads a **PDF Resume** and **TXT Job Description** via `resumeService`.
     - Collects `jobTitle` and `companyName`.
     - Calls `analysisService.runATSAnalysis()` with a simulated multi-step loading state, stores the result in `activeAnalysis`, optionally prepends it to `history`, seeds the AI chat intro message, and navigates to `results`.
   - **Results (`src/pages/ResultsPage.tsx`)**: Renders the circular ATS score indicator, 6 metric cards, matching/missing skill tags, expandable Keyword & Experience Gap breakdowns (`GapAnalysisSection`), strengths, improvement suggestions, and the **Final AI Recommendation** card (`RecommendationCard` with `Shortlisted` / `Not Shortlisted` verdict, upskill roadmap, and alternative roles).
   - **History (`src/pages/HistoryPage.tsx`)**: Search, verdict filter (`All`, `Shortlisted`, `Not Shortlisted`), score/date sorting, view results, and delete confirmation modal.
   - **AI Assistant (`src/pages/AIChatPage.tsx`)**: Contextual follow-up Q&A grounded in `activeAnalysis`, suggested question chips, typing indicator, and clear conversation modal via `chatService`.
   - **Profile & Settings (`src/pages/ProfilePage.tsx`)**: Edit account modal, target seniority & resume preferences, notification toggles, live Light/Dark theme switcher (`data-theme` attribute), privacy toggles, clear history, About modal, and Log Out.

### Folder Responsibilities

| Folder | Purpose |
|---|---|
| `src/types/` | TypeScript contracts (`analysis.ts`, `resume.ts`, `chat.ts`, `navigation.ts`) that your backend JSON responses should match. |
| `src/data/` | Static mock payloads (`mockAnalysis.ts`, `mockHistory.ts`, `mockChat.ts`, `mockProfile.ts`) used when no backend is connected. |
| `src/services/` | Isolated API boundary (`authService.ts`, `resumeService.ts`, `analysisService.ts`, `chatService.ts`). **You only need to edit these files to connect the backend.** |
| `src/pages/` | Top-level screens (`AuthPage`, `HomePage`, `AnalyzerPage`, `ResultsPage`, `HistoryPage`, `AIChatPage`, `ProfilePage`). |
| `src/components/` | Reusable UI primitives (`common/`, `navigation/`, `dashboard/`, `analyzer/`, `results/`). |
| `src/hooks/` | `useToast.ts` for non-blocking toast notifications. |

---

## 2. Backend Integration Overview (How Many Endpoints You Need)

To replace all frontend mocks with your Python FastAPI backend, you need **10 endpoints total** (or **6 core endpoints** if you keep user profile/history local initially):

### Core Required Endpoints (6)
1. `POST /api/v1/auth/login` — Sign in with email & password
2. `POST /api/v1/auth/register` — Create a new user account
3. `POST /api/v1/auth/logout` — Revoke session / token
4. `POST /api/v1/auth/forgot-password` — Trigger password reset email
5. `POST /api/v1/analyze` — Upload Resume PDF + Job Description TXT + role metadata and return full `ATSAnalysisResult`
6. `POST /api/v1/chat/follow-up` — Answer follow-up questions grounded in the active analysis

### Recommended Persistence Endpoints (4)
7. `GET /api/v1/history` — Fetch saved resume analyses for the signed-in user
8. `DELETE /api/v1/history/{analysis_id}` — Delete a specific saved analysis
9. `GET /api/v1/profile` — Fetch user profile & preferences
10. `PUT /api/v1/profile` — Save updated account details, theme, and notification preferences

*(Optional)* If you want separate file validation/parsing before running the full analysis:
- `POST /api/v1/documents/parse-pdf` — Extract text/page count from an uploaded PDF via `pypdf` before final submission.

---

## 3. Detailed Endpoint Contracts

### A. Authentication (`src/services/authService.ts`)

#### 1. `POST /api/v1/auth/login`
- **Request Body (`application/json`)**:
  ```json
  {
    "email": "elena.chen@careersync.dev",
    "password": "user-password"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "user": {
      "id": "user-123",
      "name": "Elena Chen",
      "email": "elena.chen@careersync.dev"
    },
    "accessToken": "eyJ..."
  }
  ```

#### 2. `POST /api/v1/auth/register`
- **Request Body (`application/json`)**:
  ```json
  {
    "fullName": "Elena Chen",
    "email": "elena.chen@careersync.dev",
    "password": "user-password"
  }
  ```
- **Response (`201 Created`)**: Same shape as `/login`.

#### 3. `POST /api/v1/auth/forgot-password`
- **Request Body (`application/json`)**: `{ "email": "elena.chen@careersync.dev" }`
- **Response (`200 OK`)**: `{ "message": "Password reset instructions sent." }`

#### 4. `POST /api/v1/auth/logout`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response (`200 OK`)**: `{ "success": true }`

---

### B. Resume & ATS Analysis (`src/services/resumeService.ts` & `src/services/analysisService.ts`)

Currently, `AnalyzerPage.tsx` parses file metadata in `resumeService` and calls `analysisService.runATSAnalysis(payload)`.
When connecting your Python backend, update `AnalyzerPage` / `analysisService` to pass the actual `File` objects (or upload them in `multipart/form-data`) directly to your FastAPI route:

#### 5. `POST /api/v1/analyze`
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `resume_pdf`: Binary `.pdf` file
  - `job_description_txt`: Binary `.txt` file (or raw JD text string)
  - `job_title`: String (e.g. `"Full-Stack Software Engineer"`)
  - `company_name`: String (e.g. `"LinearLabs Cloud"`)
- **Response (`200 OK`)** — Must match `ATSAnalysisResult` in `src/types/analysis.ts`:
  ```json
  {
    "id": "analysis-1732700000",
    "jobTitle": "Full-Stack Software Engineer",
    "companyName": "LinearLabs Cloud",
    "resumeFileName": "Elena_Chen_Resume_2026.pdf",
    "jobDescriptionFileName": "LinearLabs_FullStack_JD.txt",
    "analyzedAt": "Nov 27, 2026 · 09:42 AM",
    "matchLabel": "Good Match",
    "matchSummary": "Short 1-2 sentence overview of ATS fit.",
    "metrics": {
      "atsMatchScore": 78,
      "matchingSkillsCount": 9,
      "missingSkillsCount": 4,
      "keywordCoverage": 74,
      "experienceMatch": 81,
      "resumeQuality": 88
    },
    "matchingSkills": ["Python", "React", "REST APIs", "SQL", "Git"],
    "missingSkills": ["Docker", "AWS", "CI/CD", "System Design"],
    "keywordGap": {
      "requiredKeywords": ["Python", "React", "Docker", "AWS"],
      "foundKeywords": ["Python", "React"],
      "missingKeywords": ["Docker", "AWS"],
      "coveragePercentage": 74
    },
    "experienceGap": {
      "requiredExperience": "3–5 years production full-stack",
      "resumeExperience": "3.2 years full-stack web & Python API",
      "relevantMatchPercentage": 81,
      "insufficientAreas": ["Containerized deployment pipelines (Docker / ECS)"],
      "breakdown": [
        {
          "area": "Frontend Engineering (React & TypeScript)",
          "requiredLevel": "3+ yrs",
          "candidateLevel": "3.2 yrs",
          "status": "matched",
          "note": "Strong component architecture alignment."
        }
      ]
    },
    "strengths": [
      "Strong technical skill alignment across Python, React, and SQL."
    ],
    "improvementSuggestions": [
      "Improve project descriptions with measurable latency or deployment metrics."
    ],
    "recommendation": {
      "verdict": "Shortlisted",
      "recommendationScore": 78,
      "summary": "Recommended for recruiter screening.",
      "reasons": ["Meets core Python/React/SQL stack requirements."],
      "candidateStrengths": ["Full-stack fluency"],
      "areasRequiringImprovement": ["Add containerization metrics"],
      "upskillPlan": [
        {
          "id": "upskill-1",
          "skill": "Docker & Containerization",
          "priority": "High",
          "recommendedAction": "Containerize an existing Python + React project.",
          "estimatedDuration": "1–2 weeks"
        }
      ],
      "alternativeRoles": [
        {
          "id": "alt-1",
          "title": "Frontend Platform Engineer",
          "matchPercentage": 89,
          "reason": "Strong React and TypeScript overlap.",
          "overlappingSkills": ["React", "TypeScript", "REST APIs", "Git"]
        }
      ]
    }
  }
  ```

> **Note on `matchLabel` & `verdict` values:**
> - `matchLabel` must be one of: `"Strong Match" | "Good Match" | "Needs Improvement"`
> - `recommendation.verdict` must be one of: `"Shortlisted" | "Not Shortlisted"`
> - `experienceGap.breakdown[].status` must be one of: `"matched" | "partial" | "gap"`
> - `recommendation.upskillPlan[].priority` must be one of: `"High" | "Medium" | "Low"`

---

### C. AI Follow-Up Chat (`src/services/chatService.ts`)

#### 6. `POST /api/v1/chat/follow-up`
- **Request Body (`application/json`)**:
  ```json
  {
    "analysisId": "analysis-1732700000",
    "prompt": "Why is my ATS score 78% instead of 90%+?",
    "conversationHistory": [
      { "sender": "user", "content": "..." },
      { "sender": "assistant", "content": "..." }
    ]
  }
  ```
- **Response (`200 OK`)** — Matches `ChatMessage` in `src/types/chat.ts`:
  ```json
  {
    "id": "msg-1732700123",
    "sender": "assistant",
    "content": "Your ATS match score is 78% because Docker, AWS, and CI/CD were not detected...",
    "timestamp": "09:45 AM",
    "highlights": ["Score: 78%", "Missing: Docker, AWS, CI/CD"]
  }
  ```

---

### D. History & Profile Persistence (Optional / Phase 2)

#### 7. `GET /api/v1/history`
- Returns `HistoryAnalysisItem[]`:
  ```json
  [
    {
      "id": "analysis-1732700000",
      "jobTitle": "Full-Stack Software Engineer",
      "companyName": "LinearLabs Cloud",
      "resumeFileName": "Elena_Chen_Resume_2026.pdf",
      "atsScore": 78,
      "analyzedDate": "Nov 27, 2026",
      "verdict": "Shortlisted",
      "result": { "...full ATSAnalysisResult object..." }
    }
  ]
  ```

#### 8. `DELETE /api/v1/history/{analysis_id}`
- Deletes an analysis record by ID and returns `{ "deleted": true }`.

#### 9. `GET /api/v1/profile` & `PUT /api/v1/profile`
- Reads and updates `UserProfileSettings` (`name`, `email`, `roleTitle`, `location`, `targetSeniority`, `autoSaveHistory`, `highlightMissingKeywords`, `emailAlerts`, `upskillReminders`, `roleMatchDigest`, `anonymizeExports`, `retainLocalSession`, `theme`).

---

## 4. Step-by-Step Integration Checklist

1. **Create a Vite API base config** (when ready to connect):
   - Add `VITE_API_BASE_URL=http://localhost:8000` in `.env` (or proxy `/api` in `vite.config.ts` to avoid CORS issues).
2. **Enable CORS in FastAPI**:
   - Allow your frontend origin (`http://localhost:3000`) with `CORSMiddleware` in FastAPI (`allow_methods=["*"]`, `allow_headers=["*"]`).
3. **Replace mock calls inside `src/services/`**:
   - Look for `// TODO:` comments in:
     - `src/services/authService.ts`
     - `src/services/resumeService.ts`
     - `src/services/analysisService.ts`
     - `src/services/chatService.ts`
   - Swap the `setTimeout` mock blocks with `fetch(`${API_BASE_URL}/api/v1/...`)` calls.
4. **Pass raw `File` objects in `AnalyzerPage.tsx`**:
   - Store the selected `File` references alongside `ResumeDocument` and `JobDescriptionDocument` so `analysisService.runATSAnalysis()` can construct a `FormData` payload for `POST /api/v1/analyze`.
5. **Load History on Sign-In (`src/App.tsx`)**:
   - After `handleAuthenticated`, fetch `GET /api/v1/history` and `GET /api/v1/profile` instead of initializing solely from `MOCK_HISTORY_ITEMS` and `DEFAULT_USER_PROFILE`.
6. **Verify Type Safety**:
   - Run `npm run lint` (`tsc --noEmit`) and `npm run build` after wiring your endpoints to ensure backend responses align with `src/types/`.
