import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Target, AlertCircle, CheckCircle2, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const SkillGapAnalysis = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { journey, advanceStage } = useJourney();

  const careerId = searchParams.get('careerId') || journey.selectedCareerId || 'web-developer';

  const [loading, setLoading] = useState(true);
  const [skillGap, setSkillGap] = useState(null);

  useEffect(() => {
    const fetchSkillGap = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/skills/gap/${careerId}`);
        if (res.data.success) {
          setSkillGap(res.data.skillGap);
        }
      } catch (err) {
        console.error('Skill gap fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkillGap();
  }, [careerId]);

  const handleNext = async () => {
    await advanceStage('roadmap', 'skill_gap', careerId);
    navigate(`/roadmap?careerId=${careerId}`);
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Calculating your personal skill gaps...</p>
      </div>
    );
  }

  const skills = skillGap?.skills || [];
  const careerTitle = skillGap?.careerTitle || 'Web Developer';

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">
            Skill Gap Analysis
          </h2>
          <Badge variant="purple">Step 10 of 16</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">Target: {careerTitle}</p>
      </div>

      {/* Legend matching Screen 10 */}
      <Card className="p-2.5 bg-slate-50 border-slate-100 flex items-center justify-around text-[10px] font-bold text-slate-600">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-indigo-600"></span> You Have
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-400"></span> Required
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span> High Gap
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Met / Low
        </span>
      </Card>

      {/* Skill Gap Cards matching Screen 10 */}
      <div className="space-y-2.5">
        {skills.map((skill) => {
          const isHigh = skill.priority === 'High';
          const isMedium = skill.priority === 'Medium';
          const isLow = skill.priority === 'Low' || skill.currentPercentage >= skill.requiredPercentage;

          return (
            <Card key={skill.name} className="p-3.5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-800">{skill.name}</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  isHigh ? 'bg-rose-100 text-rose-700' :
                  isMedium ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isHigh ? 'High Gap' : isMedium ? 'Medium Gap' : 'Target Met'}
                </span>
              </div>

              {/* Numerical comparison */}
              <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                <span className="text-indigo-600 font-bold">You: {skill.currentPercentage}%</span>
                <span>Req: {skill.requiredPercentage}%</span>
                <span className={isHigh ? 'text-rose-600 font-bold' : isMedium ? 'text-amber-600 font-bold' : 'text-emerald-600'}>
                  Gap: {skill.gap}%
                </span>
              </div>

              {/* Visual Multi-Layer Bar */}
              <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                {/* Target Marker */}
                <div
                  className="absolute top-0 bottom-0 bg-slate-300 rounded-full"
                  style={{ width: `${skill.requiredPercentage}%` }}
                />
                {/* User Current Fill */}
                <div
                  className={`absolute top-0 bottom-0 rounded-full transition-all duration-500 ${
                    isLow ? 'bg-emerald-500' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${Math.min(100, skill.currentPercentage)}%` }}
                />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Focus Callout matching Screen 10 */}
      <Card className="p-3 bg-indigo-50/70 border-indigo-100 text-xs text-indigo-950 flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Focus:</strong> Improve your web technologies (<span className="text-indigo-700 font-bold">HTML, CSS, JavaScript</span>) and <span className="text-indigo-700 font-bold">UI Design</span> to reach career readiness!
        </p>
      </Card>

      <Button
        fullWidth
        onClick={handleNext}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        View Personalized Roadmap
      </Button>
    </div>
  );
};
