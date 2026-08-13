import React from 'react';

const LoadingSpinner = ({ label = 'Loading GASC System...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-3">
      <div className="w-10 h-10 border-4 border-gobi-maroon border-t-gobi-gold rounded-full animate-spin"></div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
    </div>
  );
};

export default LoadingSpinner;
