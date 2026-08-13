import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  User,
  ShieldAlert,
  QrCode,
  Users,
  Building2,
  FileSpreadsheet,
  CheckSquare,
  Award,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const { user, activeTab, setActiveTab } = useAuth();

  const role = user?.role || 'student';

  const getNavItems = () => {
    switch (role) {
      case 'student':
        return [
          { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
          { id: 'apply', label: 'Apply Outpass', icon: PlusCircle },
          { id: 'history', label: 'Outpass History', icon: History },
          { id: 'profile', label: 'My Profile', icon: User },
        ];
      case 'tutor':
        return [
          { id: 'dashboard', label: 'Tutor Approvals', icon: CheckSquare },
          { id: 'history', label: 'Department History', icon: History },
          { id: 'profile', label: 'Staff Profile', icon: User },
        ];
      case 'hod':
        return [
          { id: 'dashboard', label: 'HOD Department Queue', icon: Building2 },
          { id: 'history', label: 'Department Audit History', icon: History },
          { id: 'profile', label: 'HOD Profile', icon: User },
        ];
      case 'principal':
        return [
          { id: 'dashboard', label: 'Executive Dashboard', icon: ShieldCheck },
          { id: 'history', label: 'Institutional Master Register', icon: History },
          { id: 'profile', label: 'Principal Profile', icon: User },
        ];
      case 'warden':
        return [
          { id: 'dashboard', label: 'Warden Queue', icon: Building2 },
          { id: 'history', label: 'Hostel Log History', icon: History },
          { id: 'profile', label: 'Staff Profile', icon: User },
        ];
      case 'security':
        return [
          { id: 'dashboard', label: 'Gate Control Terminal', icon: QrCode },
          { id: 'logs', label: 'Check-In / Out Logs', icon: FileSpreadsheet },
          { id: 'profile', label: 'Guard Profile', icon: User },
        ];
      case 'admin':
        return [
          { id: 'dashboard', label: 'System Overview', icon: LayoutDashboard },
          { id: 'users', label: 'User Directory', icon: Users },
          { id: 'history', label: 'Master Outpass Register', icon: History },
          { id: 'profile', label: 'Admin Profile', icon: User },
        ];
      default:
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ];
    }
  };

  const items = getNavItems();

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200 shrink-0 min-h-[calc(100vh-5rem)] p-4 shadow-sm">
      
      {/* Role Pill Header */}
      <div className="mb-6 p-3 rounded-xl bg-slate-900 text-white flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gobi-maroon text-gobi-gold flex items-center justify-center font-bold">
          {role.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            {role} Portal
          </h3>
          <p className="text-[11px] text-slate-400 truncate max-w-[140px]">
            {user?.department || 'GASC Campus'}
          </p>
        </div>
      </div>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                isActive
                  ? 'bg-gobi-maroon text-white shadow-md shadow-gobi-maroon/20 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-gobi-gold' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* College Info Box */}
      <div className="mt-8 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-950">
        <div className="flex items-center gap-2 text-xs font-bold text-gobi-maroon mb-1">
          <ShieldAlert className="w-4 h-4 text-gobi-gold" />
          <span>Curfew & Safety Policy</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Standard evening campus curfew is <strong>6:30 PM</strong> for hostellers. All local outpasses must be signed out at gate security.
        </p>
      </div>

    </aside>
  );
};

export default Sidebar;
