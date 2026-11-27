export type ChatSender = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  content: string;
  timestamp: string;
  highlights?: string[];
}

export interface SuggestedQuestion {
  id: string;
  label: string;
  prompt: string;
}
