import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, Sparkles, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const CareerComparison = () => {
  const navigate = useNavigate();
  const { setSelectedCareer } = useJourney();

  const [careerId1, setCareerId1] = useState('web-developer');
  const [careerId2, setCareerId2] = useState('ui-ux-designer');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const res = await api.post('/careers/compare', { careerId1, careerId2 });
      if (res.data.success) {
        setComparison(res.data.comparison);
      }
    } catch (err) {
      console.error('Comparison error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparison();
  }, [careerId1, careerId2]);

  const careerOptions = [
    { id: 'web-developer', label: 'Web Developer' },
    { id: 'ui-ux-designer', label: 'UI/UX Designer' },
    { id: 'game-developer', label: 'Game Developer' },
    { id: 'software-developer', label: 'Software Developer' },
    { id: 'digital-media-creator', label: 'Photographer / Media' },
    { id: 'sports-technologist', label: 'Sports Technologist' },
    { id: 'data-scientist-ai', label: 'AI & Data Scientist' }
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">Career Comparison</h2>
          <Badge variant="purple" icon={Scale}>Side-by-Side</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">Compare requirements & education pathways</p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Career 1</label>
          <select
            value={careerId1}
            onChange={(e) => setCareerId1(e.target.value)}
            className="w-full p-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {careerOptions.map((opt) => (
              <option key={opt.id} value={opt.id} disabled={opt.id === careerId2}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Career 2</label>
          <select
            value={careerId2}
            onChange={(e) => setCareerId2(e.target.value)}
            className="w-full p-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {careerOptions.map((opt) => (
              <option key={opt.id} value={opt.id} disabled={opt.id === careerId1}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Personalized AI Verdict Card */}
      {comparison?.verdict && (
        <Card className="bg-gradient-to-r from-indigo-50 via-purple-50 to-white border-indigo-100 p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Personalized AI Verdict</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {comparison.verdict}
          </p>
        </Card>
      )}

      {/* Comparison Grid */}
      {comparison && (
        <div className="space-y-3 text-xs">
          {/* Match % */}
          <div className="grid grid-cols-2 gap-2">
            <Card className="text-center p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{comparison.career1.title}</span>
              <div className="text-xl font-extrabold text-indigo-600 font-heading mt-1">
                {comparison.career1.matchPercentage}%
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Your Profile Match</span>
            </Card>

            <Card className="text-center p-3">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{comparison.career2.title}</span>
              <div className="text-xl font-extrabold text-purple-600 font-heading mt-1">
                {comparison.career2.matchPercentage}%
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Your Profile Match</span>
            </Card>
          </div>

          {/* Daily Work */}
          <Card className="space-y-2 p-3">
            <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Day-to-Day Work</h4>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 bg-slate-50 rounded-lg text-slate-700">
                <span className="font-bold block text-slate-900 mb-0.5">{comparison.career1.title}</span>
                {comparison.career1.typicalDay}
              </div>
              <div className="p-2 bg-slate-50 rounded-lg text-slate-700">
                <span className="font-bold block text-slate-900 mb-0.5">{comparison.career2.title}</span>
                {comparison.career2.typicalDay}
              </div>
            </div>
          </Card>

          {/* Core Skills */}
          <Card className="space-y-2 p-3">
            <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Key Skills</h4>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="space-y-1">
                {comparison.career1.requiredSkills.slice(0, 3).map(s => (
                  <div key={s.name} className="px-2 py-1 bg-indigo-50 text-indigo-800 rounded font-medium">
                    {s.name} ({s.required}%)
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                {comparison.career2.requiredSkills.slice(0, 3).map(s => (
                  <div key={s.name} className="px-2 py-1 bg-purple-50 text-purple-800 rounded font-medium">
                    {s.name} ({s.required}%)
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setSelectedCareer(careerId1);
            navigate(`/explorer?careerId=${careerId1}`);
          }}
          className="py-2.5 text-xs"
        >
          Select {comparison?.career1?.title || 'Career 1'}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setSelectedCareer(careerId2);
            navigate(`/explorer?careerId=${careerId2}`);
          }}
          className="py-2.5 text-xs"
        >
          Select {comparison?.career2?.title || 'Career 2'}
        </Button>
      </div>
    </div>
  );
};
