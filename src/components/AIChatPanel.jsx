import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Loader2, Sparkles, MessageSquare, ArrowLeft } from 'lucide-react';
const THINKING_WORDS = ['Thinking...', 'Calculating...', 'Processing...', 'Analyzing...', 'Computing...', 'Reasoning...'];

function ThinkingIndicator({ compact, avatarSize, iconSize, textSize }) {
  const [wordIdx, setWordIdx] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setWordIdx(prev => (prev + 1) % THINKING_WORDS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex justify-start">
      <div className="flex gap-3 max-w-[80%]">
        <div className={`${avatarSize} rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5`}>
          <Bot size={iconSize} className="text-purple-400" />
        </div>
        <div className={`rounded-lg ${compact ? 'px-3 py-2' : 'px-4 py-3'} bg-[#1e1e1e] flex items-center gap-2 ${textSize}`}>
          <Loader2 size={compact ? 12 : 14} className="animate-spin text-purple-400" />
          <span className="text-gray-500 transition-opacity duration-300">{THINKING_WORDS[wordIdx]}</span>
        </div>
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  'What databases do you manage?',
  'Tell me about your projects',
  'What AI/LLM experience do you have?',
  'Where do you work currently?',
];

function parseInlineMarkdown(text) {
  if (!text) return text;

  const parts = [];
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const str = match[0];
    if (str.startsWith('[') && str.includes('](')) {
      const linkMatch = str.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && /^(https:\/\/|mailto:)/i.test(linkMatch[2])) {
        parts.push(
          <a
            key={keyIdx++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 underline font-medium"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(str);
      }
    } else if (str.startsWith('**') && str.endsWith('**')) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-white">
          {str.slice(2, -2)}
        </strong>
      );
    } else if (str.startsWith('*') && str.endsWith('*')) {
      parts.push(
        <em key={keyIdx++} className="italic text-gray-300">
          {str.slice(1, -1)}
        </em>
      );
    } else {
      parts.push(str);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

function renderFormattedText(text) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let listItems = [];

  const flushList = (key) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} className="list-disc pl-5 my-2 space-y-1.5">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    const isBullet = /^[*\-•]\s+/.test(trimmed);

    if (isBullet) {
      const content = trimmed.replace(/^[*\-•]\s+/, '');
      listItems.push(
        <li key={idx} className="leading-relaxed">
          {parseInlineMarkdown(content)}
        </li>
      );
    } else {
      flushList(idx);
      if (trimmed.length > 0) {
        elements.push(
          <p key={idx} className={elements.length > 0 ? 'mt-2' : ''}>
            {parseInlineMarkdown(line)}
          </p>
        );
      }
    }
  });

  flushList('end');
  return <div className="space-y-2 text-gray-200 text-xs md:text-sm leading-relaxed text-justify sm:text-left break-words">{elements}</div>;
}

function LiveChatPanel({ compact, onCloseChat, onUnavailable, showVisitorPrompt }) {
  const [visitorName, setVisitorName] = useState(() => {
    if (typeof window === 'undefined') return '';
    const stored = localStorage.getItem('emmet_visitor_name');
    if (stored) return stored;
    const params = new URLSearchParams(window.location.search);
    const v = params.get('visitor') || params.get('name') || params.get('ref');
    return v && v.length < 35 && !v.includes('http') ? v : '';
  });

  const [showModal, setShowModal] = useState(() => {
    if (typeof window === 'undefined') return false;
    const storedName = localStorage.getItem('emmet_visitor_name');
    const dismissed = localStorage.getItem('emmet_modal_dismissed');
    return !storedName && !dismissed;
  });

  const [modalInput, setModalInput] = useState('');

  const [messages, setMessages] = useState(() => {
    const name = (visitorName || '').trim();
    const text = name
      ? `Hi ${name}! I'm EMMET, Yash's AI assistant. Ask me anything about his skills, experience, or projects.`
      : "Hi! I'm EMMET, Yash's AI assistant. Ask me anything about his skills, experience, or projects.";
    return [{ role: 'assistant', text }];
  });

  const handleSaveName = (nameToSave) => {
    const finalName = (nameToSave !== undefined ? nameToSave : modalInput).trim();
    if (finalName) {
      setVisitorName(finalName);
      localStorage.setItem('emmet_visitor_name', finalName);
      if (messages.length === 1) {
        setMessages([
          { role: 'assistant', text: `Hi ${finalName}! I'm EMMET, Yash's AI assistant. Ask me anything about his skills, experience, or projects.` }
        ]);
      }
    }
    localStorage.setItem('emmet_modal_dismissed', 'true');
    setShowModal(false);
  };

  const handleDismissModal = () => {
    localStorage.setItem('emmet_modal_dismissed', 'true');
    setShowModal(false);
  };
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingIdx, setTypingIdx] = useState(-1);
  const [typingProgress, setTypingProgress] = useState(0);
  const typingRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const prevLoading = useRef(false);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typingProgress]);

  useEffect(() => {
    if (!compact && inputRef.current) {
      inputRef.current.focus();
    }
  }, [compact]);

  useEffect(() => {
    if (prevLoading.current && !loading && inputRef.current) {
      inputRef.current.focus();
    }
    prevLoading.current = loading;
  }, [loading]);

  useEffect(() => {
    if (typingIdx === -1) return;
    const msg = messages[typingIdx];
    if (!msg || msg.role !== 'assistant') return;

    const speed = msg.text.length > 200 ? 8 : 15;
    let hapticCounter = 0;
    typingRef.current = setInterval(() => {
      setTypingProgress(prev => {
        const next = prev + Math.ceil(Math.random() * 2 + 1);
        if (next >= msg.text.length) {
          clearInterval(typingRef.current);
          // Small delay before removing the typing indicator state
          setTimeout(() => {
            setTypingIdx(-1);
            setTypingProgress(0);
          }, 50);
          return msg.text.length;
        }
        return next;
      });
      // Haptic pulse every ~10 characters
      hapticCounter++;
      if (hapticCounter % 5 === 0 && navigator.vibrate) {
        navigator.vibrate(8);
      }
    }, speed);
    return () => clearInterval(typingRef.current);
  }, [typingIdx, messages]);

  const handleSend = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    const userMsg = { role: 'user', text: msg };
    const appendReply = reply => {
      setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
      setTypingProgress(0);
      setTypingIdx(messages.length + 1);
    };

    setMessages(prev => [...prev, userMsg]);
    if (!text) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.slice(1).slice(-6).concat(userMsg) }),
      });

      if (response.status === 429) {
        appendReply('Too many requests. Please wait a minute before trying again.');
        return;
      }

      const data = await response.json();
      if (response.status === 503 && data.code === 'chat_disabled') {
        onUnavailable();
        return;
      }
      if (!response.ok || typeof data.reply !== 'string') throw new Error('Chat unavailable');

      appendReply(data.reply);
    } catch {
      appendReply('Chat is temporarily unavailable. You can reach Yash at yashdafade93@gmail.com.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const textSize = compact ? 'text-xs' : 'text-sm';
  const avatarSize = compact ? 'w-7 h-7' : 'w-9 h-9';
  const iconSize = compact ? 13 : 16;

  const content = (
    <>
      {showVisitorPrompt && showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-[#1e1e1e] border border-[#333] rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Bot size={20} className="text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Welcome to AI Chat!</h3>
                <p className="text-[11px] text-gray-400">State your name or company before we begin!</p>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Your Name / Company (Optional)
              </label>
              <input
                type="text"
                value={modalInput}
                onChange={e => setModalInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                placeholder="e.g. Alex / Google Recruiter"
                className="w-full bg-[#141414] border border-[#333] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 outline-none focus:border-purple-500/60"
                autoFocus
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => handleSaveName()}
                className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors shadow-md shadow-purple-900/30"
              >
                Save & Continue
              </button>
              <button
                onClick={handleDismissModal}
                className="py-2 px-3 rounded-lg bg-[#2d2d2d] hover:bg-[#383838] text-gray-400 hover:text-white text-xs font-medium transition-colors"
              >
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <div ref={listRef} className={`flex-1 overflow-y-auto ${compact ? 'p-3 space-y-3' : 'p-6 space-y-4'}`}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 ${compact ? 'max-w-[95%]' : 'max-w-[80%]'} ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`${avatarSize} rounded-full flex items-center justify-center shrink-0 mt-0.5 ${msg.role === 'user' ? 'bg-blue-500/20' : 'bg-purple-500/20'}`}>
                {msg.role === 'user' ? <User size={iconSize} className="text-blue-400" /> : <Bot size={iconSize} className="text-purple-400" />}
              </div>
              <div className={`rounded-xl ${compact ? 'px-3 py-2.5' : 'px-4 py-3.5'} ${msg.role === 'user' ? 'bg-blue-600/15 border border-blue-500/30 text-gray-100 shadow-sm' : 'bg-gradient-to-br from-[#2a2734] to-[#1e1c26] border border-purple-500/25 shadow-md text-gray-200'} ${compact ? 'max-w-[92%]' : 'max-w-[85%] md:max-w-[80%]'} leading-relaxed ${textSize}`}>
                {i === typingIdx
                  ? renderFormattedText(msg.text.slice(0, typingProgress))
                  : renderFormattedText(msg.text)}
              </div>
            </div>
          </div>
        ))}

        {messages.length === 1 && !loading && (
          <div className="pt-4">
            <p className={`${compact ? 'text-[10px]' : 'text-xs'} text-gray-600 mb-3 flex items-center gap-1.5`}>
              <Sparkles size={compact ? 10 : 12} className="text-purple-500" /> Try asking:
            </p>
            <div className={`flex flex-wrap gap-2 ${compact ? '' : ''}`}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s)}
                  className={`px-3 py-1.5 rounded-lg border border-gray-700/50 bg-[#1e1e1e] ${compact ? 'text-[10px]' : 'text-xs'} text-gray-400 hover:text-purple-400 hover:border-purple-500/30 transition-colors`}
                >
                  <MessageSquare size={compact ? 10 : 12} className="inline mr-1.5 -mt-0.5" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && <ThinkingIndicator compact={compact} avatarSize={avatarSize} iconSize={iconSize} textSize={textSize} />}
      </div>

      <div className={`${compact ? 'p-3' : 'p-4'} border-t border-[#1e1e1e] shrink-0 bg-[#1e1e1e] z-20`}>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about Yash…"
            aria-label="Question about Yash"
            maxLength={1000}
            disabled={loading}
            className={`flex-1 bg-[#1e1e1e] border border-[#333] rounded outline-none transition-colors disabled:opacity-40 ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'} text-gray-300 placeholder-gray-600 focus:border-purple-500/40`}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className={`rounded bg-purple-500/20 border border-purple-500/30 flex items-center justify-center hover:bg-purple-500/30 transition-colors disabled:opacity-30 ${compact ? 'w-8 h-8' : 'w-10 h-10'}`}
          >
            <Send size={compact ? 14 : 18} className="text-purple-400" />
          </button>
        </div>
      </div>
    </>
  );

  if (compact) {
    return (
      <div className="flex flex-col h-full bg-[#252526]">
        <div className="h-9 px-4 flex items-center text-[11px] font-bold tracking-wider text-gray-500 uppercase border-b border-[#1e1e1e]">
          <span className="flex items-center gap-1.5"><Bot size={14} className="text-purple-400" /> EMMET AI</span>
        </div>
        {content}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      <div className="flex-none px-4 md:px-6 py-3 md:py-4 bg-[#1e1e1e] border-b border-[#2d2d2d] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg md:text-2xl font-bold text-white flex items-center gap-2 truncate">
            <Bot className="text-purple-400 shrink-0" size={20} /> EMMET — AI Assistant
          </h1>
          <p className="text-[11px] md:text-xs text-gray-500 mt-0.5 truncate">Ask me anything about Yash's skills, experience, or projects</p>
        </div>
        {onCloseChat && (
          <button
            onClick={onCloseChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 border border-purple-500/30 text-xs font-semibold shrink-0 transition-colors shadow-sm"
          >
            <ArrowLeft size={14} /> Back to Code
          </button>
        )}
      </div>
      {content}
    </div>
  );
}

export default function AIChatPanel({ active, compact, onCloseChat, showVisitorPrompt = true }) {
  const [available, setAvailable] = useState(null);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    async function checkAvailability() {
      try {
        const response = await fetch('/api/chat', { signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setAvailable(data?.enabled === true);
      } catch {
        if (!controller.signal.aborted) setAvailable(false);
      }
    }
    void checkAvailability();
    return () => controller.abort();
  }, [active]);

  if (available) {
    return <LiveChatPanel compact={compact} onCloseChat={onCloseChat} onUnavailable={() => setAvailable(false)} showVisitorPrompt={showVisitorPrompt} />;
  }

  return (
    <section className="flex h-full flex-col items-start gap-4 overflow-y-auto bg-[#1e1e1e] p-6 text-gray-300">
      <h1 className="text-lg font-semibold text-white">Portfolio chat</h1>
      <p role="status" className="text-sm">
        {available === null ? 'Checking chat availability…' : 'Chat is temporarily offline.'}
      </p>
      <a className="text-sm text-blue-300 underline" href="mailto:yashdafade93@gmail.com">Email Yash</a>
      {onCloseChat && (
        <button type="button" onClick={onCloseChat} className="flex items-center gap-2 rounded border border-gray-600 px-3 py-2 text-sm">
          <ArrowLeft size={14} aria-hidden="true" /> Back to portfolio
        </button>
      )}
    </section>
  );
}
