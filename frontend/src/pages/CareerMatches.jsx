import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, PenTool, Gamepad2, Code, Camera, Activity, ChevronRight, Sparkles, Award } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const CareerMatches = () => {
  const navigate = useNavigate();
  const { advanceStage, setSelectedCareer } = useJourney();

  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const res = await api.get('/careers');
        if (res.data.success && res.data.matches) {
          setMatches(res.data.matches);
        }
      } catch (err) {
        console.error('Matches fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const handleSelectCareer = async (careerId) => {
    await setSelectedCareer(careerId);
    await advanceStage('why_career', 'careers', careerId);
    navigate(`/why-career?careerId=${careerId}`);
  };

  const getIconComponent = (iconType, idx) => {
    if (iconType === 'trophy' || idx === 0) return <Trophy className="w-5 h-5 text-amber-500" />;
    if (iconType === 'pen-tool' || idx === 1) return <PenTool className="w-5 h-5 text-indigo-500" />;
    if (iconType === 'gamepad' || idx === 2) return <Gamepad2 className="w-5 h-5 text-emerald-500" />;
    if (iconType === 'code' || idx === 3) return <Code className="w-5 h-5 text-blue-500" />;
    if (iconType === 'camera' || idx === 4) return <Camera className="w-5 h-5 text-pink-500" />;
    return <Activity className="w-5 h-5 text-teal-500" />;
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Calculating your dynamic career matches...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">Top Career Matches for You</h2>
          <Badge variant="purple" icon={Sparkles}>
            Ranked
          </Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">Calculated from your complete profile and assessment</p>
      </div>

      {/* 6 Ranked Career Cards matching Screen 7 */}
      <div className="space-y-2.5">
        {matches.map((career, idx) => {
          const rank = idx + 1;
          const isTopMatch = rank === 1;

          return (
            <Card
              key={career.id || idx}
              hover
              onClick={() => handleSelectCareer(career.id)}
              className={`p-3.5 flex items-center justify-between transition-all ${
                isTopMatch ? 'ring-2 ring-indigo-500 bg-gradient-to-r from-indigo-50/70 via-white to-white' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Rank Number */}
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                  rank === 1 ? 'bg-amber-100 text-amber-800' :
                  rank === 2 ? 'bg-slate-100 text-slate-700' :
                  rank === 3 ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-600'
                }`}>
                  {rank}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-800 font-heading">
                      {career.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-black text-indigo-600">
                      {career.matchPercentage}% Match
                    </span>
                    <span className="text-[10px] text-slate-400">•</span>
                    <span className="text-[10px] font-medium text-slate-500">
                      {career.field}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  {getIconComponent(career.iconType, idx)}
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </Card>
          );
        })}
      </div>

      <Button
        fullWidth
        onClick={() => handleSelectCareer(matches[0]?.id || 'web-developer')}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        Explore #{1} Match ({matches[0]?.title || 'Web Developer'})
      </Button>
    </div>
  );
};
