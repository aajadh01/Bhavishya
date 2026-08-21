import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Lock, ChevronRight } from 'lucide-react';
import { useJourney, STAGES } from '../../context/JourneyContext';

export const JourneyStepper = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { journey, isStageAccessible } = useJourney();

  const currentPath = location.pathname;

  return (
    <div className="bg-white border-b border-slate-100 py-2.5 px-3 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 min-w-max">
        {STAGES.map((stage, idx) => {
          const isCompleted = journey.completedStages?.includes(stage.key);
          const isCurrent = currentPath === stage.path || journey.currentStage === stage.key;
          const accessible = isStageAccessible(stage.key);

          return (
            <React.Fragment key={stage.key}>
              <button
                type="button"
                disabled={!accessible}
                onClick={() => accessible && navigate(stage.path)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200 ring-2 ring-indigo-300 ring-offset-1'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    : accessible
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-50 text-slate-400 cursor-not-allowed opacity-60'
                }`}
              >
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold">
                  {isCompleted ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : !accessible ? (
                    <Lock className="w-2.5 h-2.5" />
                  ) : (
                    stage.num
                  )}
                </span>
                <span className="truncate max-w-[110px]">{stage.label}</span>
              </button>

              {idx < STAGES.length - 1 && (
                <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
