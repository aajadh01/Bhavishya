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
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/mentor/history');
        if (res.data.success && res.data.messages) {
          setMessages(res.data.messages);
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

  const starterPrompts = [
    'Explain HTML tags',
    'What should I learn today?',
    'Give me a project idea',
    'Why is this skill important?'
  ];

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
        <Badge variant="purple">Web Development</Badge>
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
              className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] shrink-0 mb-1">
                  🤖
                </div>
              )}

              <div
                className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>

              {isUser && (
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] shrink-0 mb-1 font-bold">
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
            <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center animate-spin">
              <Sparkles className="w-3 h-3 text-indigo-600" />
            </div>
            <span>AI Mentor is thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="pt-2 flex gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask anything..."
          className="flex-1 px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
        />
        <Button type="submit" size="md" icon={Send} disabled={!inputText.trim() || sending}>
          Send
        </Button>
      </form>
    </div>
  );
};
