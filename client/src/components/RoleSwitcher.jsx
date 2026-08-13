import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserCheck, Shield, GraduationCap, Building2, UserCog, Award, ShieldCheck } from 'lucide-react';

const RoleSwitcher = () => {
  const { user, switchRole } = useAuth();

  const roles = [
    { key: 'student', label: 'Student View', icon: GraduationCap, color: 'bg-emerald-600' },
    { key: 'tutor', label: 'Tutor / Mentor', icon: UserCheck, color: 'bg-blue-600' },
    { key: 'hod', label: 'HOD Portal', icon: Building2, color: 'bg-amber-600' },
    { key: 'principal', label: 'Principal Portal', icon: ShieldCheck, color: 'bg-gobi-maroon' },
    { key: 'warden', label: 'Hostel Warden', icon: Building2, color: 'bg-purple-600' },
    { key: 'security', label: 'Gate Security', icon: Shield, color: 'bg-slate-700' },
    { key: 'admin', label: 'System Admin', icon: UserCog, color: 'bg-rose-600' },
  ];

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 shadow-inner border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 font-medium">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold bg-gobi-gold text-slate-950">
          GASC Interactive Tester
        </span>
        <span className="text-slate-400 hidden md:inline">Quick Persona Switcher:</span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {roles.map((r) => {
          const Icon = r.icon;
          const isActive = user?.role === r.key;
          return (
            <button
              key={r.key}
              onClick={() => switchRole(r.key)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-all ${
                isActive
                  ? `${r.color} text-white shadow-md ring-2 ring-white/20`
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RoleSwitcher;
