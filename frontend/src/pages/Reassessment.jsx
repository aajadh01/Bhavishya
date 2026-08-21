import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, TrendingUp, Sparkles, CheckCircle2, ArrowRight, Award, Trophy } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const Reassessment = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [loading, setLoading] = useState(true);
  const [reassessment, setReassessment] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setLoading(true);
        const res = await api.get('/reassessment/status');
        if (res.data.existingReassessment) {
          setReassessment(res.data.existingReassessment);
        } else if (res.data.isUnlocked) {
          // Auto-trigger calculation
          const submitRes = await api.post('/reassessment/submit');
          if (submitRes.data.success) {
            setReassessment(submitRes.data.reassessment);
          }
        }
      } catch (err) {
        console.error('Reassessment error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleNext = async () => {
    await advanceStage('report', 'reassessment');
    navigate('/report');
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Recalculating your skill gains & career matches...</p>
      </div>
    );
  }

  const scoreRows = [
    { label: 'Problem Solving', before: 74, after: 85, delta: '+11%' },
    { label: 'Logical Thinking', before: 78, after: 88, delta: '+10%' },
    { label: 'Digital Skills', before: 40, after: 65, delta: '+25%' },
    { label: 'Creativity', before: 75, after: 83, delta: '+8%' }
  ];

  const updatedCareers = [
    { rank: 1, title: 'Web Developer', match: 94, delta: '↑ +3%' },
    { rank: 2, title: 'UI/UX Designer', match: 89, delta: '↑ +3%' },
    { rank: 3, title: 'Game Developer', match: 87, delta: '↑ +4%' },
    { rank: 4, title: 'Software Developer', match: 84, delta: '↑ +3%' },
    { rank: 5, title: 'Sports Technology', match: 78, delta: '↑ +5%' }
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header Banner matching Screen 16 */}
      <Card className="bg-gradient-to-b from-emerald-50/70 via-white to-white border-emerald-100 p-4 text-center space-y-1.5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-1">
          <TrendingUp className="w-6 h-6" />
        </div>
        <h2 className="text-base font-extrabold text-slate-800 font-heading">
          Reassessment Complete!
        </h2>
        <p className="text-xs font-semibold text-emerald-700">
          Your skills have improved significantly through your coursework.
        </p>
      </Card>

      {/* Before -> After Skill Deltas matching Screen 16 */}
      <Card className="space-y-2.5">
        <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>Skill Area</span>
          <div className="flex gap-4">
            <span>Before</span>
            <span>After</span>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          {scoreRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-800">{row.label}</span>
              <div className="flex items-center gap-3 font-bold">
                <span className="text-slate-500">{row.before}%</span>
                <span className="text-emerald-500">➔</span>
                <span className="text-emerald-600 font-extrabold">{row.after}%</span>
                <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-md">
                  {row.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Updated Career Recommendations matching Screen 16 */}
      <Card className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Updated Career Matches
        </h3>
        <div className="space-y-1.5 text-xs">
          {updatedCareers.map((c) => (
            <div key={c.title} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                  {c.rank}
                </span>
                <span className="font-bold text-slate-800">{c.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black text-indigo-600">{c.match}%</span>
                <span className="text-emerald-600 font-bold text-xs">{c.delta}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Button
        fullWidth
        onClick={handleNext}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        Generate Growth Report
      </Button>
    </div>
  );
};
