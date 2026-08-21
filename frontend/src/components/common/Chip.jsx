import React from 'react';
import { Check, X } from 'lucide-react';

export const Chip = ({
  label,
  selected = false,
  onClick,
  onRemove,
  icon: Icon,
  className = ''
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 select-none ${
        selected
          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      } ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {selected && !onRemove && <Check className="w-3 h-3 stroke-[2.5]" />}
      <span>{label}</span>
      {onRemove && (
        <span
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:bg-white/20 p-0.5 rounded-full"
        >
          <X className="w-3 h-3" />
        </span>
      )}
    </button>
  );
};
