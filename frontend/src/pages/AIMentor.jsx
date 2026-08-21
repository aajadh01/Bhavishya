import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Bot, User, ArrowRight, MessageSquare } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const AIMentor = () => {
  const { user } = useAuth();
  const { journey } = useJourney();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [careerTitle, setCareerTitle] = useState('Career Guidance');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/mentor/history');
        if (res.data.success) {
          if (res.data.messages) setMessages(res.data.messages);
          if (res.data.careerTitle) setCareerTitle(res.data.careerTitle);
        }
      } catch (err) {
        console.error('Mentor fetch error:', err);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    setInputText('');
    const tempUserMsg = {
      id: `temp_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    try {
      const res = await api.post('/mentor/chat', { text });
      if (res.data.success && res.data.mentorMessage) {
        setMessages((prev) => [...prev.filter((m) => m.id !== tempUserMsg.id), res.data.userMessage, res.data.mentorMessage]);
      }
    } catch (err) {
      console.error('Chat send error:', err);
    } finally {
      setSending(false);
    }
  };

  const getStarterPrompts = (career) => {
    const c = (career || '').toLowerCase();
    if (c.includes('data') || c.includes('ai')) {
      return ['Explain Python variables', 'What should I learn today?', 'Give me an AI project idea', 'Why is Data Science in demand?'];
    }
    if (c.includes('photo') || c.includes('media')) {
      return ['Explain Rule of Thirds', 'What is Aperture & ISO?', 'What should I learn today?', 'Give me a photo project idea'];
    }
    if (c.includes('design') || c.includes('ui')) {
      return ['Explain Figma Auto-layout', 'What should I learn today?', 'Give me an app design idea', 'Why is UI/UX important?'];
    }
    if (c.includes('game')) {
      return ['Explain 2D Physics & Sprites', 'What should I learn today?', 'Give me a game project idea', 'How do game engines work?'];
    }
    if (c.includes('sport')) {
      return ['Explain Match Video Analytics', 'What should I learn today?', 'Give me a sports data project idea', 'How do wearable sensors work?'];
    }
    return ['What should I learn today?', 'Give me a project idea', 'Explain key fundamentals', 'Why is this skill important?'];
  };

  const starterPrompts = getStarterPrompts(careerTitle);

  return (
    <div className="flex flex-col h-[650px] p-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 font-heading">AI Mentor</h2>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Online & Ready to Help
            </p>
          </div>
        </div>
        <Badge variant="purple">{careerTitle}</Badge>
      </div>

      {/* Suggested Prompt Chips matching Screen 13 */}
      <div className="py-2.5 overflow-x-auto no-scrollbar flex gap-1.5 border-b border-slate-100">
        {starterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSend(prompt)}
            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold rounded-full shrink-0 border border-indigo-100 transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Stream matching Screen 13 */}
      <div className="flex-1 overflow-y-auto py-3 space-y-3">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id || idx}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 font-bold ${
                  isUser
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-sm'
                }`}
              >
                {isUser ? (user?.name ? user.name[0].toUpperCase() : 'U') : '🤖'}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none font-medium'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div
                  className={`text-[9px] mt-1 text-right ${
                    isUser ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                </div>
              </div>
            </div>
          );
        })}

        {sending && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-xs shadow-sm">
              🤖
            </div>
            <div className="bg-slate-50 border border-slate-200 text-slate-500 rounded-2xl rounded-tl-none px-3.5 py-2 text-xs flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer matching Screen 13 */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="pt-2 border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Ask about ${careerTitle}, skills, projects...`}
          className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition outline-none"
        />
        <Button
          type="submit"
          disabled={!inputText.trim() || sending}
          size="sm"
          icon={Send}
          className="px-3.5 py-2.5 rounded-xl shadow-md shadow-indigo-100"
        >
          Send
        </Button>
      </form>
    </div>
  );
};
