import { ATSAnalysisResult } from '../types/analysis';
import { ChatMessage } from '../types/chat';

/**
 * AI Follow-Up Chat Service
 *
 * TODO: Connect to Python LangGraph / FastAPI streaming chat endpoint
 * (e.g., POST /api/v1/chat/follow-up) grounded in the active `ATSAnalysisResult`.
 */
export const chatService = {
  async sendFollowUpMessage(
    prompt: string,
    activeAnalysis: ATSAnalysisResult,
  ): Promise<ChatMessage> {
    // Simulated typing latency
    await new Promise((resolve) => setTimeout(resolve, 900));

    const q = prompt.toLowerCase();
    const missingList = activeAnalysis.missingSkills.join(', ');
    const matchingList = activeAnalysis.matchingSkills.slice(0, 4).join(', ');
    const score = activeAnalysis.metrics.atsMatchScore;

    let content = '';
    let highlights: string[] = [];

    if (q.includes('score') || q.includes('low')) {
      content = `Your current ATS match score for ${activeAnalysis.jobTitle} at ${activeAnalysis.companyName} is ${score}%. While your core stack (${matchingList}) matches well, the ATS deducted points because ${missingList} were not detected in your resume text and keyword coverage sits at ${activeAnalysis.keywordGap.coveragePercentage}%.`;
      highlights = [
        `Score: ${score}% (${activeAnalysis.matchLabel})`,
        `Keyword coverage: ${activeAnalysis.keywordGap.coveragePercentage}%`,
      ];
    } else if (q.includes('learn first') || q.includes('upskill') || q.includes('priority')) {
      const topPlans = activeAnalysis.recommendation.upskillPlan.slice(0, 2);
      content = `Start with high-priority infrastructure gaps: ${topPlans
        .map((p) => `${p.skill} (${p.estimatedDuration})`)
        .join(' followed by ')}. ${topPlans[0]?.recommendedAction ?? ''}`;
      highlights = topPlans.map((p) => `${p.priority}: ${p.skill}`);
    } else if (q.includes('improve') || q.includes('bullet') || q.includes('resume')) {
      content = `Focus on three high-impact edits: (1) Quantify your project bullets with latency, uptime, or throughput metrics, (2) weave missing job-description terms like ${activeAnalysis.missingSkills.slice(0, 3).join(', ')} into real project context, and (3) mirror exact phrasing from the ${activeAnalysis.companyName} job description in your summary.`;
      highlights = [
        'Add measurable impact metrics',
        `Mirror ${activeAnalysis.missingSkills.slice(0, 2).join(' & ')} keywords`,
      ];
    } else if (q.includes('keyword') || q.includes('missing')) {
      content = `You are currently missing ${activeAnalysis.keywordGap.missingKeywords.length} key terms from the job description: ${activeAnalysis.keywordGap.missingKeywords.join(', ')}. Adding authentic project bullets covering the top 2–3 terms could lift your ATS score above 85%.`;
      highlights = activeAnalysis.keywordGap.missingKeywords.slice(0, 4);
    } else if (q.includes('alternative') || q.includes('role') || q.includes('other')) {
      const roles = activeAnalysis.recommendation.alternativeRoles;
      content = `Based on your existing skills (${matchingList}), you are an immediate strong fit for: ${roles
        .map((r) => `${r.title} (${r.matchPercentage}% match)`)
        .join(', ')}.`;
      highlights = roles.map((r) => `${r.title} · ${r.matchPercentage}%`);
    } else {
      content = `For the ${activeAnalysis.jobTitle} role at ${activeAnalysis.companyName}, your strongest differentiators are ${matchingList} (${activeAnalysis.metrics.resumeQuality}% resume quality). Addressing ${missingList} and adding quantifiable results to your experience section is the fastest path to boosting your ${score}% ATS match.`;
      highlights = [`Verdict: ${activeAnalysis.recommendation.verdict}`, `Match: ${score}%`];
    }

    return {
      id: `msg-${Date.now()}`,
      sender: 'assistant',
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      highlights,
    };
  },
};
