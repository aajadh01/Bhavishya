import React from 'react';

export const Badge = ({
  children,
  variant = 'purple', // 'purple', 'emerald', 'amber', 'rose', 'slate'
  size = 'md', // 'sm', 'md'
  icon: Icon,
  className = ''
}) => {
  const variantStyles = {
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200'
  }[variant];

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5'
  }[size];

  return (
    <span className={`inline-flex items-center font-semibold rounded-full border ${variantStyles} ${sizeStyles} ${className}`}>
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      {children}
    </span>
  );
};
