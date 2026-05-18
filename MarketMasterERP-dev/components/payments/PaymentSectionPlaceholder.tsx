import React from 'react';

interface PaymentSectionPlaceholderProps {
  title: string;
  description: string;
  bullets: string[];
  badge?: string;
}

export const PaymentSectionPlaceholder: React.FC<PaymentSectionPlaceholderProps> = ({
  title,
  description,
  bullets,
  badge = 'Phase 1 Placeholder',
}) => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
            {badge}
          </span>
        </div>
        <p className="max-w-3xl text-slate-600">{description}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Planned In This Screen</h3>
        <div className="space-y-3">
          {bullets.map((item) => (
            <div key={item} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
