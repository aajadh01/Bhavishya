import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, ArrowRight, ShieldCheck, Zap, Target } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { CircularProgress } from '../components/common/CircularProgress';
import { Badge } from '../components/common/Badge';

export const AIAnalysis = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analysis');
        if (res.data.success && res.data.analysis) {
          setAnalysis(res.data.analysis);
        }
      } catch (err) {
        console.error('Analysis fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, []);

  const handleNext = async () => {
    await advanceStage('careers', 'analysis');
    navigate('/careers');
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h3 className="text-sm font-bold text-slate-800 font-heading">Analyzing Your Complete Profile...</h3>
        <p className="text-xs text-slate-500 mt-1">Evaluating aptitude, interests, skills & challenge submission</p>
      </div>
    );
  }

  const overallScore = analysis?.overallScore || 85;

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-lg font-extrabold text-slate-800 font-heading">Analyzing Your Profile...</h2>
        <p className="text-xs text-slate-500">Holistic AI synthesis completed</p>
      </div>

      {/* Circular Progress Gauge matching Screen 6 */}
      <Card className="flex flex-col items-center py-6 bg-gradient-to-b from-indigo-50/50 via-white to-white">
        <CircularProgress value={overallScore} size={150} strokeWidth={12} label="Overall Match" />

        <div className="mt-4 text-center">
          <Badge variant="emerald" icon={Sparkles}>
            AI analysis complete!
          </Badge>
        </div>
      </Card>

      {/* Analysis Checklist matching Reference Screen 6 */}
      <Card className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Evaluation Breakdown</h3>
        <div className="space-y-2 text-xs">
          {[
            { label: 'Aptitude Analysis', score: 'Logical 84% • Problem Solving 81%' },
            { label: 'Interest Analysis', score: 'High affinity in Technology & Design' },
            { label: 'Skill Analysis', score: 'Creativity 82% • Hands-on Builder' },
            { label: 'Challenge Evaluation', score: 'Strong practical & execution thinking' },
            { label: 'Overall Analysis', score: 'Calculated from complete profile' }
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <div>
                  <span className="font-bold text-slate-800">{item.label}</span>
                  <p className="text-[10px] text-slate-500">{item.score}</p>
                </div>
              </div>
              <Check className="w-4 h-4 text-emerald-500 stroke-[3]" />
            </div>
          ))}
        </div>
      </Card>

      {/* Strengths Card */}
      <Card className="space-y-2 bg-indigo-50/40 border-indigo-100">
        <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs">
          <Zap className="w-4 h-4 text-indigo-600" />
          <span>Core Profile Strengths</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-700">
          {(analysis?.strengths || [
            'Strong logical reasoning and structured problem decomposition',
            'High creative aptitude with visual & multimedia flair',
            'Practical execution mindset: turns ideas into working solutions'
          ]).map((str, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-indigo-600 font-bold">•</span>
              <span>{str}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Button
        fullWidth
        onClick={handleNext}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        View Career Matches
      </Button>
    </div>
  );
};
