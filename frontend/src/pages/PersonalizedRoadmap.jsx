import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, Lock, Sparkles, ArrowRight, FolderGit2, Star } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const PersonalizedRoadmap = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { journey, advanceStage } = useJourney();

  const careerId = searchParams.get('careerId') || journey.selectedCareerId || 'web-developer';

  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState(null);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/roadmap/${careerId}`);
        if (res.data.success) {
          setRoadmap(res.data.roadmap);
        }
      } catch (err) {
        console.error('Roadmap fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoadmap();
  }, [careerId]);

  const handleNext = async () => {
    await advanceStage('decision', 'roadmap', careerId);
    navigate('/decision');
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Synthesizing your 4-level personalized roadmap...</p>
      </div>
    );
  }

  const levels = roadmap?.levels || [];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">
            Your Roadmap
          </h2>
          <Badge variant="purple">4 Levels</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Customized for {roadmap?.careerTitle || 'your selected career'} & your hobbies
        </p>
      </div>

      {/* 4 Levels Timeline matching Screen 11 */}
      <div className="space-y-3 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-slate-200">
        {levels.map((lvl, idx) => {
          const isLvl1 = lvl.levelNumber === 1;
          const isLvl4 = lvl.levelNumber === 4;

          return (
            <Card
              key={lvl.levelNumber || idx}
              className={`relative pl-10 pr-4 py-3.5 space-y-2 ${
                isLvl1 ? 'border-indigo-500 shadow-md bg-gradient-to-r from-indigo-50/40 via-white to-white' : ''
              }`}
            >
              {/* Status Circle Indicator */}
              <div className="absolute left-3 top-4">
                {isLvl1 ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                ) : isLvl4 ? (
                  <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
                    <Star className="w-3 h-3 fill-current" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center">
                    <span className="text-[10px] font-bold">{lvl.levelNumber}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 font-heading">
                    {lvl.title}
                  </h3>
                  {isLvl1 && <Badge variant="emerald" size="sm">Active</Badge>}
                  {isLvl4 && <Badge variant="amber" size="sm">Capstone</Badge>}
                </div>
              </div>

              {/* Topics Bullets */}
              <ul className="space-y-1 text-xs text-slate-600">
                {(lvl.topics || []).map((top) => (
                  <li key={top.id || top.title} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span>{top.title}</span>
                  </li>
                ))}
                {lvl.project && (
                  <li className="p-2 mt-1 bg-amber-50 rounded-lg border border-amber-100 text-amber-900 font-medium text-[11px]">
                    🎯 <strong>{lvl.project.title}:</strong> {lvl.project.features.join(' • ')}
                  </li>
                )}
              </ul>
            </Card>
          );
        })}
      </div>

      <Button
        fullWidth
        onClick={handleNext}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        View Full Roadmap
      </Button>
    </div>
  );
};
