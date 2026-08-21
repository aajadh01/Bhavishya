import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Laptop, Upload, ArrowRight, Clock, Award, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const AIChallenge = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [challenge, setChallenge] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        setLoading(true);
        const res = await api.get('/challenge/current');
        if (res.data.success && res.data.challenge) {
          setChallenge(res.data.challenge);
          if (res.data.challenge.submissionText) {
            setSubmissionText(res.data.challenge.submissionText);
          }
        }
      } catch (err) {
        console.error('Challenge fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchChallenge();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAttachedFileName(file.name);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post('/challenge/submit', {
        submissionText,
        attachmentUrl: attachedFileName ? `uploaded_${attachedFileName}` : null
      });

      await advanceStage('analysis', 'challenge');
      navigate('/analysis');
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting challenge');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDoLater = async () => {
    await advanceStage('analysis', 'challenge');
    navigate('/analysis');
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">AI is tailoring your personalized challenge...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 font-heading">Real-World AI Challenge</h2>
          <p className="text-xs text-slate-500">Step 5 of 16 • Hands-on Application</p>
        </div>
        <Badge variant="purple" icon={Sparkles}>
          AI Generated
        </Badge>
      </div>

      {/* Challenge Card */}
      <Card className="space-y-3 bg-gradient-to-b from-indigo-50/40 to-white border-indigo-100">
        <h3 className="text-sm font-extrabold text-indigo-900 leading-snug">
          {challenge?.title || 'Interactive School Event & Showcase Portal'}
        </h3>
        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
          {challenge?.description || `Imagine your school wants a website for its annual sports & creative event.\n\nDesign an idea for the website. Explain what pages it should have and how you would make it useful for students.`}
        </p>

        {/* Visual Mockup Illustration matching screen 5 */}
        <div className="p-3 bg-slate-900 rounded-xl text-white shadow-inner relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 mb-2 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </span>
            <span>school-sports-hub.edu</span>
            <span>📱 Mobile Ready</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-slate-800 p-2 rounded-lg border border-slate-700">
              <span className="text-indigo-400 font-bold">🏐 Live Match Schedule</span>
              <p className="text-slate-300 text-[9px] mt-0.5">Volleyball Finals at 4 PM</p>
            </div>
            <div className="bg-slate-800 p-2 rounded-lg border border-slate-700">
              <span className="text-pink-400 font-bold">📷 Photo Gallery</span>
              <p className="text-slate-300 text-[9px] mt-0.5">120+ High-res captures</p>
            </div>
          </div>
        </div>

        {/* Evaluation Rubric Chips */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">Evaluated On:</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {['Creativity', 'Logic', 'Problem Solving', 'Technical', 'Practical Thinking'].map(r => (
              <span key={r} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium">
                {r}
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* Submission Area */}
      <Card className="space-y-2">
        <label className="block text-xs font-bold text-slate-800">
          Your Proposed Solution:
        </label>
        <textarea
          rows="4"
          value={submissionText}
          onChange={(e) => setSubmissionText(e.target.value)}
          placeholder="Type your ideas, features, and suggested design layout here..."
          className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none leading-relaxed"
        />

        {/* Attachment Upload (Optional) */}
        <div className="flex items-center justify-between pt-1">
          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition">
            <Upload className="w-3.5 h-3.5" />
            <span>{attachedFileName ? 'Change Diagram' : 'Attach Diagram / Notes'}</span>
            <input type="file" className="hidden" onChange={handleFileUpload} />
          </label>
          {attachedFileName && (
            <span className="text-[11px] text-indigo-600 font-semibold truncate max-w-[140px]">
              ✓ {attachedFileName}
            </span>
          )}
        </div>
      </Card>

      <div className="space-y-2">
        <Button
          fullWidth
          onClick={handleSubmit}
          loading={submitting}
          icon={ArrowRight}
          className="py-3 shadow-lg shadow-indigo-200"
        >
          Submit My Solution
        </Button>

        <button
          type="button"
          onClick={handleDoLater}
          className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800 py-1.5 transition"
        >
          I'll do it later
        </button>
      </div>
    </div>
  );
};
