import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Trash2, Bot, User, Loader2, MessageSquare, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { streamChat } from '../services/openrouter';
import { useChatStore } from '../store/useChatStore';
import { useNotesStore } from '../store/useNotesStore';

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export default function ChatPanel({ isOpen, onClose, initialQuery }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuery = useRef('');

  const { messages, isStreaming, streamingContent, addMessage, setStreaming, appendStream, clearStream, clearChat } = useChatStore();
  const notes = useNotesStore((s) => s.notes);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Focus on open
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  // Handle search bar query (fire only for new values)
  useEffect(() => {
    if (initialQuery && isOpen && initialQuery !== lastQuery.current) {
      lastQuery.current = initialQuery;
      handleSend(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, isOpen]);

  const handleSend = async (override?: string) => {
    const q = override || input.trim();
    if (!q || isStreaming) return;
    setInput('');

    addMessage({ id: crypto.randomUUID(), role: 'user', content: q, created_at: new Date().toISOString() });
    setStreaming(true);
    clearStream();

    try {
      const ctx = notes; // RAG handles relevance filtering internally
      const history = messages.map((m) => ({ role: m.role, content: m.content }));

      let full = '';
      for await (const chunk of streamChat(q, ctx, history)) {
        full += chunk;
        appendStream(chunk);
      }

      addMessage({ id: crypto.randomUUID(), role: 'assistant', content: full, created_at: new Date().toISOString() });
    } catch (err) {
      addMessage({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `âš ï¸ ${(err as Error).message}`,
        created_at: new Date().toISOString(),
      });
    } finally {
      setStreaming(false);
      clearStream();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="flex flex-col h-full bg-surface border-l border-surface-border"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-text-primary">Assistant</h3>
                <p className="text-xs text-text-muted">Ask about your notes</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                id="btn-clear-chat"
                onClick={() => { clearChat(); toast.success('Chat cleared'); }}
                className="p-1.5 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                id="btn-close-chat"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 && !isStreaming ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-12 h-12 rounded-2xl bg-accent/5 flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6 text-accent/40" />
                </div>
                <p className="text-text-secondary text-sm mb-1">Ask me anything</p>
                <p className="text-text-muted text-xs max-w-[200px]">
                  I can search through your notes and help you find information
                </p>
              </div>
            ) : (
              messages.map((msg) => <Bubble key={msg.id} role={msg.role} content={msg.content} />)
            )}

            {/* Streaming */}
            {isStreaming && streamingContent && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-accent" />
                </div>
                <div className="flex-1 bg-primary rounded-xl rounded-tl-sm px-4 py-3 text-sm text-text-primary leading-relaxed">
                  {streamingContent}
                  <span className="inline-block w-1.5 h-4 bg-accent/50 ml-0.5 animate-pulse" />
                </div>
              </div>
            )}

            {isStreaming && !streamingContent && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-accent" />
                </div>
                <div className="flex items-center gap-2 bg-primary rounded-xl rounded-tl-sm px-4 py-3">
                  <Loader2 className="w-4 h-4 text-accent animate-spin" />
                  <span className="text-text-muted text-sm">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-surface-border shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Ask about your notes..."
                disabled={isStreaming}
                className="flex-1 px-4 py-2.5 bg-primary border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none disabled:opacity-50"
              />
              <button
                id="btn-send-chat"
                onClick={() => handleSend()}
                disabled={!input.trim() || isStreaming}
                className="p-2.5 bg-accent hover:bg-accent-hover text-primary rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Bubble({ role, content }: { role: string; content: string }) {
  const isUser = role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${isUser ? 'bg-accent/20' : 'bg-accent/10'}`}>
        {isUser ? <User className="w-4 h-4 text-accent" /> : <Bot className="w-4 h-4 text-accent" />}
      </div>
      <div className={`flex-1 max-w-[85%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
        isUser ? 'bg-accent/10 text-text-primary rounded-tr-sm' : 'bg-primary text-text-primary rounded-tl-sm'
      }`}>
        {isUser ? (
          <div className="whitespace-pre-wrap">{content}</div>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none prose-p:my-1 prose-li:my-0.5 prose-pre:bg-[#0a0a0a] prose-pre:border prose-pre:border-[#2a2a2a] prose-pre:rounded-lg prose-code:text-accent prose-code:font-mono prose-code:text-xs prose-headings:font-display prose-a:text-accent">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
}

