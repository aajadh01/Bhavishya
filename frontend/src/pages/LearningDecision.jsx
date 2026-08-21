import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Compass, CheckCircle2, ArrowRight, BookOpen, HelpCircle } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

export const LearningDecision = () => {
  const navigate = useNavigate();
  const { setLearningChoice, advanceStage } = useJourney();
  const [loadingChoice, setLoadingChoice] = useState(false);

  const handleChoice = async (enrolled) => {
    setLoadingChoice(true);
    try {
      await setLearningChoice(enrolled);
      if (enrolled) {
        await advanceStage('learning', 'decision');
        navigate('/learning');
      } else {
        await advanceStage('explorer', 'decision');
        navigate('/explorer');
      }
    } catch (err) {
      console.error('Choice error:', err);
    } finally {
      setLoadingChoice(false);
    }
  };

  return (
    <div className="p-6 flex flex-col justify-between min-h-[650px] text-center">
      {/* Question Header matching Screen 12 */}
      <div className="space-y-2 pt-4">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-snug font-heading">
          WOULD YOU LIKE TO CONTINUE DEVELOPING YOUR SKILLS?
        </h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Choose whether you want guided interactive lessons or simply want to explore careers.
        </p>
      </div>

      {/* Center Character Illustration */}
      <div className="py-6 flex flex-col items-center justify-center relative">
        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center shadow-inner relative">
          <div className="w-24 h-24 rounded-full bg-white shadow-md flex items-center justify-center text-4xl">
            🤔
          </div>
          {/* Floating question pills */}
          <span className="absolute -top-1 -right-1 p-2 bg-indigo-600 text-white rounded-full shadow-md text-xs font-bold animate-bounce">
            ?
          </span>
          <span className="absolute bottom-2 -left-2 p-1.5 bg-emerald-500 text-white rounded-full shadow-md text-xs font-bold">
            💡
          </span>
        </div>
      </div>

      {/* Decision Action Buttons matching Screen 12 */}
      <div className="space-y-3 pb-4">
        <button
          type="button"
          disabled={loadingChoice}
          onClick={() => handleChoice(true)}
          className="w-full py-4 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-extrabold text-sm uppercase tracking-wide shadow-lg shadow-emerald-200 transition-all duration-150 flex items-center justify-center gap-2"
        >
          <BookOpen className="w-5 h-5" />
          <span>YES, START MY LEARNING JOURNEY</span>
        </button>

        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest py-0.5">
          OR
        </div>

        <button
          type="button"
          disabled={loadingChoice}
          onClick={() => handleChoice(false)}
          className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 active:scale-[0.98] text-indigo-700 border-2 border-indigo-200 font-extrabold text-sm uppercase tracking-wide transition-all duration-150 flex items-center justify-center gap-2"
        >
          <Compass className="w-5 h-5 text-indigo-600" />
          <span>NO, JUST EXPLORE CAREERS</span>
        </button>

        <p className="text-[11px] text-slate-400 font-medium pt-2">
          You can start learning later whenever you want!
        </p>
      </div>
    </div>
  );
};
