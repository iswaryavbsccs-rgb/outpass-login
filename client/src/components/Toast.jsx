import React from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const Toast = () => {
  const { toast } = useAuth();

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold ${
          isSuccess
            ? 'bg-emerald-950 text-emerald-100 border-emerald-800'
            : isError
            ? 'bg-rose-950 text-rose-100 border-rose-800'
            : 'bg-slate-900 text-slate-100 border-slate-700'
        }`}
      >
        {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
        {isError && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
        {!isSuccess && !isError && <Info className="w-4 h-4 text-gobi-gold shrink-0" />}
        
        <span>{toast.message}</span>
      </div>
    </div>
  );
};

export default Toast;
