import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, Sparkles, GraduationCap, Scale, ArrowRight, CheckCircle2, ChevronRight, Briefcase } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Chip } from '../components/common/Chip';

export const CareerExplorer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { journey, advanceStage } = useJourney();

  const careerId = searchParams.get('careerId') || journey.selectedCareerId || 'web-developer';

  const [loading, setLoading] = useState(true);
  const [career, setCareer] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchCareer = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/careers/${careerId}`);
        if (res.data.success) {
          setCareer(res.data.career);
        }
      } catch (err) {
        console.error('Career fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCareer();
  }, [careerId]);

  const handleNext = async () => {
    await advanceStage('skill_gap', 'explorer', careerId);
    navigate(`/skill-gap?careerId=${careerId}`);
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Loading career details & Indian education pathways...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Hero Card matching Screen 9 */}
      <Card className="p-4 bg-gradient-to-b from-indigo-50/70 via-white to-white space-y-3">
        <div className="flex items-center justify-between">
          <Badge variant="purple">{career?.field || 'Technology'}</Badge>
          <Badge variant="emerald">{career?.matchPercentage || 91}% Match</Badge>
        </div>

        <div className="text-center py-2">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-2 shadow-md shadow-indigo-200">
            <Briefcase className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 font-heading">
            {career?.title || 'Web Developer'}
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto">
            {career?.description}
          </p>
        </div>

        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
          <span className="font-bold text-slate-800 block mb-0.5">What do they do?</span>
          <p className="text-slate-600 leading-relaxed">{career?.typicalDay}</p>
        </div>
      </Card>

      {/* Important Skills Chips matching Screen 9 */}
      <Card className="space-y-2">
        <h3 className="text-xs font-bold text-slate-800">Important Skills</h3>
        <div className="flex flex-wrap gap-1.5">
          {(career?.requiredSkills || []).map((sk) => (
            <Chip key={sk.name} label={sk.name} selected={sk.importance === 'Core'} />
          ))}
        </div>
      </Card>

      {/* Indian Education Pathways matching Screen 9 */}
      <Card className="space-y-2.5">
        <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs">
          <GraduationCap className="w-4 h-4" />
          <span>Education Pathway (India)</span>
        </div>
        <div className="space-y-2 text-xs">
          {(career?.educationPathways || []).map((step, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-[10px] shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <span className="text-slate-700 font-medium leading-relaxed">{step}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Related Careers */}
      <Card className="space-y-2">
        <h3 className="text-xs font-bold text-slate-800">Related Careers</h3>
        <div className="flex flex-wrap gap-1.5">
          {(career?.relatedCareers || []).map((rc) => (
            <span
              key={rc}
              onClick={() => navigate(`/explorer?careerId=${rc.toLowerCase().replace(/[^a-z0-9]/g, '-')}`)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer transition"
            >
              {rc}
            </span>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={saved ? 'success' : 'outline'}
            onClick={() => setSaved(!saved)}
            icon={Bookmark}
            className="py-2.5"
          >
            {saved ? 'Saved!' : 'Save Career'}
          </Button>

          <Button
            variant="secondary"
            onClick={() => navigate('/comparison')}
            icon={Scale}
            className="py-2.5"
          >
            Compare Careers
          </Button>
        </div>

        <Button
          fullWidth
          onClick={handleNext}
          icon={ArrowRight}
          className="py-3 shadow-lg shadow-indigo-200"
        >
          Check Skill Gap
        </Button>
      </div>
    </div>
  );
};
