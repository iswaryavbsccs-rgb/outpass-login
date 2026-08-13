import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'bg-gobi-maroon', textColor = 'text-white' }) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card hover:shadow-lg transition-all flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1 font-heading">{value}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`w-12 h-12 rounded-xl ${color} ${textColor} flex items-center justify-center shadow-md shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
