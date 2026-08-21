import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp, CheckCircle2, ArrowRight, Award, Lock } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { CircularProgress } from '../components/common/CircularProgress';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';

export const ProgressTracking = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { advanceStage } = useJourney();

  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true);
        const res = await api.get('/learning/overview');
        if (res.data.success) {
          setOverview(res.data);
        }
      } catch (err) {
        console.error('Progress fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  const overallProgress = overview?.progress?.overallProgressPercentage || 48;
  const completedCount = overview?.progress?.completedTopics?.length || 0;
  const canReassess = completedCount >= 3;
  const studentName = user?.name || 'Anmol';

  const skillGains = overview?.progress?.skillGains || {
    'HTML/CSS': 45,
    'JavaScript': 30,
    'UI Design': 48,
    'Problem Solving': 81,
    'Creativity': 82,
    'Communication': 65
  };

  const skillList = [
    { name: 'HTML/CSS', val: skillGains['HTML/CSS'] || 45, color: 'bg-amber-500' },
    { name: 'JavaScript', val: skillGains['JavaScript'] || 30, color: 'bg-amber-500' },
    { name: 'UI Design', val: skillGains['UI Design'] || 48, color: 'bg-emerald-500' },
    { name: 'Problem Solving', val: skillGains['Problem Solving'] || 81, color: 'bg-indigo-600' },
    { name: 'Creativity', val: skillGains['Creativity'] || 82, color: 'bg-purple-600' },
    { name: 'Communication', val: skillGains['Communication'] || 65, color: 'bg-blue-600' }
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Overall Progress Gauge matching Screen 15 */}
      <Card className="flex flex-col items-center py-6 bg-gradient-to-b from-indigo-50/50 to-white text-center space-y-3">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          Overall Progress
        </h2>

        <CircularProgress
          value={overallProgress}
          size={140}
          strokeWidth={12}
          primaryColor="#00B894"
          secondaryColor="#6C5CE7"
          label="Completed"
        />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Keep going, {studentName}! 💪
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {completedCount} topics mastered so far
          </p>
        </div>
      </Card>

      {/* Skills Progress Bars matching Screen 15 */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Skills Progress
          </h3>
          <span className="text-[10px] text-slate-500 font-semibold">Live Growth</span>
        </div>

        <div className="space-y-2.5">
          {skillList.map((skill) => (
            <div key={skill.name} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>{skill.name}</span>
                <span className="font-bold text-slate-900">{skill.val}%</span>
              </div>
              <ProgressBar value={skill.val} color={skill.color} height="h-2" />
            </div>
          ))}
        </div>
      </Card>

      {/* Reassessment Button */}
      <Button
        fullWidth
        disabled={!canReassess}
        onClick={() => {
          advanceStage('reassessment', 'progress');
          navigate('/reassessment');
        }}
        icon={canReassess ? ArrowRight : Lock}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        {canReassess ? 'Take Reassessment & Update Careers' : `Reassessment (Complete ${Math.max(0, 3 - completedCount)} more topic)`}
      </Button>
    </div>
  );
};
