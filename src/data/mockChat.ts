import { ChatMessage, SuggestedQuestion } from '../types/chat';

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-1',
    label: 'Why is my ATS score low?',
    prompt: 'Why is my ATS score 78% instead of 90%+?',
  },
  {
    id: 'sq-2',
    label: 'Which skills should I learn first?',
    prompt: 'Which skills should I learn first?',
  },
  {
    id: 'sq-3',
    label: 'How can I improve my resume?',
    prompt: 'How can I improve my resume bullet points?',
  },
  {
    id: 'sq-4',
    label: 'What keywords am I missing?',
    prompt: 'What keywords am I missing from the job description?',
  },
  {
    id: 'sq-5',
    label: 'Which alternative roles match my skills?',
    prompt: 'Which alternative roles match my current skills?',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'assistant',
    content:
      'I reviewed your resume against the Full-Stack Software Engineer role at LinearLabs Cloud. Your ATS score is 78% (Good Match), with strong Python, React, and SQL alignment. Ask me anything about closing your skill gaps or rewriting bullets.',
    timestamp: '09:43 AM',
    highlights: ['ATS Match: 78%', '9 matching skills', '4 missing infrastructure skills'],
  },
];
