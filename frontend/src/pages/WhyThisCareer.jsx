import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Sparkles, ArrowRight, Zap, Target, BookOpen } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const WhyThisCareer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { journey, advanceStage } = useJourney();

  const careerId = searchParams.get('careerId') || journey.selectedCareerId || 'web-developer';

  const [loading, setLoading] = useState(true);
  const [whyData, setWhyData] = useState(null);

  useEffect(() => {
    const fetchWhy = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/careers/${careerId}/why`);
        if (res.data.success) {
          setWhyData(res.data.data);
        }
      } catch (err) {
        console.error('Why career fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchWhy();
  }, [careerId]);

  const handleNext = async () => {
    await advanceStage('explorer', 'why_career', careerId);
    navigate(`/explorer?careerId=${careerId}`);
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Synthesizing personalized match rationale...</p>
      </div>
    );
  }

  const title = whyData?.title || 'Web Developer';
  const matchPercentage = whyData?.matchPercentage || 91;

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">
            Why {title}?
          </h2>
          <p className="text-xs text-slate-500">Step 8 of 16 • Match Evidence</p>
        </div>
        <Badge variant="emerald" size="md">
          {matchPercentage}% Match
        </Badge>
      </div>

      {/* Supporting Evidence List matching Reference Screen 8 */}
      <Card className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Why This Matches You:
        </h3>
        <div className="space-y-2 text-xs">
          {[
            'You are interested in making websites & digital tools',
            'You have strong logical thinking and problem solving skills',
            'You performed really well in the real-world challenge',
            'You enjoy technology and practical hands-on building',
            'Your creativity and photography interest help in designing attractive websites'
          ].map((point, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span className="text-slate-700 font-medium leading-tight">{point}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Your Strengths Badges matching Screen 8 */}
      <Card className="space-y-2">
        <h3 className="text-xs font-bold text-slate-800">Your Strengths</h3>
        <div className="flex flex-wrap gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold">
            Problem Solving • 81%
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold">
            Logical Thinking • 84%
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 text-xs font-bold">
            Creativity • 82%
          </div>
        </div>
      </Card>

      {/* Skills to Develop */}
      <Card className="space-y-2 bg-amber-50/40 border-amber-100">
        <h3 className="text-xs font-bold text-amber-900">Skills to Develop on Your Roadmap</h3>
        <div className="flex flex-wrap gap-1.5">
          {['HTML/CSS', 'JavaScript', 'UI Design'].map((skill) => (
            <span key={skill} className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-800 text-xs font-semibold">
              {skill}
            </span>
          ))}
        </div>
      </Card>

      <Button
        fullWidth
        onClick={handleNext}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        Explore This Career
      </Button>
    </div>
  );
};
