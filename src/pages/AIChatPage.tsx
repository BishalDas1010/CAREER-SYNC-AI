import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2 } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { SUGGESTED_QUESTIONS } from '../data/mockChat';
import { chatService } from '../services/chatService';
import { ATSAnalysisResult } from '../types/analysis';
import { ChatMessage } from '../types/chat';

interface AIChatPageProps {
  activeAnalysis: ATSAnalysisResult;
  messages: ChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onShowToast: (message: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function AIChatPage({
  activeAnalysis,
  messages,
  onMessagesChange,
  onShowToast,
}: AIChatPageProps) {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (rawPrompt: string) => {
    const text = rawPrompt.trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onMessagesChange((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const reply = await chatService.sendFollowUpMessage(text, activeAnalysis);
      onMessagesChange((prev) => [...prev, reply]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  return (
    <div className="stack-md">
      <div className="chat-shell">
        {/* Chat Header */}
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <Bot size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Career-Sync AI Coach</div>
              <div
                style={{
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Context: {activeAnalysis.jobTitle} · {activeAnalysis.companyName} (
                {activeAnalysis.metrics.atsMatchScore}% match)
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setConfirmClearOpen(true)}
            disabled={messages.length === 0}
            style={{ minHeight: 38, padding: '6px 10px', fontSize: 13 }}
          >
            <Trash2 size={15} />
            Clear
          </button>
        </div>

        {/* Message List */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div
              style={{
                margin: 'auto',
                textAlign: 'center',
                maxWidth: 420,
                padding: '24px 16px',
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Sparkles size={22} />
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                Ask about your ATS analysis
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 6 }}>
                Select a suggested question below or type your own question about missing
                keywords, upskilling priority, or bullet-point improvements.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble ${msg.sender}`}
              >
                <p style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                {msg.highlights && msg.highlights.length > 0 && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: '1px solid var(--border-hairline)',
                      fontSize: 12,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {msg.highlights.join(' · ')}
                  </div>
                )}
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: 11,
                    marginTop: 5,
                    opacity: 0.72,
                    textAlign: msg.sender === 'user' ? 'right' : 'left',
                  }}
                >
                  {msg.timestamp}
                </div>
              </div>
            ))
          )}

          {isTyping && (
            <div className="chat-bubble assistant" aria-label="AI is typing">
              <div className="typing-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        <div className="chat-suggestions" aria-label="Suggested follow-up questions">
          {SUGGESTED_QUESTIONS.map((sq) => (
            <button
              key={sq.id}
              type="button"
              className="suggestion-chip"
              onClick={() => void sendMessage(sq.prompt)}
              disabled={isTyping}
            >
              {sq.label}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <form className="chat-input-bar" onSubmit={handleFormSubmit}>
          <input
            type="text"
            className="input-control"
            placeholder="Ask about your ATS score, missing skills, or role fit..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            aria-label="Follow-up chat input"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!inputValue.trim() || isTyping}
            aria-label="Send message"
            style={{ minWidth: 48, padding: '0 16px' }}
          >
            <Send size={17} />
          </button>
        </form>
      </div>

      <Modal
        open={confirmClearOpen}
        title="Clear Conversation?"
        onClose={() => setConfirmClearOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmClearOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onMessagesChange([]);
                setConfirmClearOpen(false);
                onShowToast('Conversation cleared', 'info');
              }}
            >
              Clear Chat
            </button>
          </>
        }
      >
        <p>This will clear all messages in the current AI follow-up chat session.</p>
      </Modal>
    </div>
  );
}
