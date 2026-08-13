import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { ShieldCheck, GraduationCap, Building2, UserCheck, Eye, EyeOff, Lock, AlertCircle, ArrowRight, UserCog } from 'lucide-react';

const LoginPage = ({ onLoginSuccess }) => {
  const { setUser, showToast } = useAuth();
  const [portalTab, setPortalTab] = useState('student'); // 'student', 'hod', 'principal', 'staff'
  const [identifier, setIdentifier] = useState('22UCS045');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const portals = [
    { key: 'student', label: 'Student Portal', icon: GraduationCap, defaultUser: '22UCS045', role: 'Student' },
    { key: 'hod', label: 'HOD Portal', icon: Building2, defaultUser: 'HOD-CS-01', role: 'Head of Department' },
    { key: 'principal', label: 'Principal Portal', icon: ShieldCheck, defaultUser: 'PRIN-GASC-01', role: 'Executive Principal' },
    { key: 'staff', label: 'Staff & Security', icon: UserCheck, defaultUser: 'SEC-GATE-01', role: 'Staff / Guard' },
  ];

  const handlePortalSwitch = (portal) => {
    setPortalTab(portal.key);
    setIdentifier(portal.defaultUser);
    setPassword('password123');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg('Please enter your Roll Number / Staff ID and Password');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login({
        identifier: identifier.trim(),
        password,
        targetPortal: portalTab,
      });

      const userData = res.data;
      localStorage.setItem('gasc_token', userData.token);
      localStorage.setItem('gasc_demo_role', userData.role);
      setUser(userData);
      showToast(`Welcome back, ${userData.name} (${userData.role.toUpperCase()})`, 'success');
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="gobi-gradient-header p-6 text-white text-center relative">
          <div className="w-14 h-14 rounded-full bg-white p-1 mx-auto mb-3 shadow-lg flex items-center justify-center ring-4 ring-gobi-gold/30">
            <span className="font-heading font-extrabold text-gobi-maroon text-2xl">GASC</span>
          </div>
          <h2 className="text-xl font-extrabold font-heading">Gobi Arts & Science College</h2>
          <p className="text-xs text-amber-200 mt-1">Autonomous • Affiliated to Bharathiar University (Estd. 1968)</p>
          <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-gobi-gold text-slate-950 font-extrabold text-[10px] uppercase tracking-wider">
            Secure Outpass Portal
          </span>
        </div>

        {/* Portal Tabs */}
        <div className="grid grid-cols-4 bg-slate-100 p-1 border-b border-slate-200">
          {portals.map((p) => {
            const Icon = p.icon;
            const isActive = portalTab === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => handlePortalSwitch(p)}
                className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all flex flex-col items-center gap-1 ${
                  isActive
                    ? 'bg-white text-gobi-maroon shadow-md font-extrabold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-gobi-maroon' : 'text-slate-400'}`} />
                <span className="truncate max-w-[70px]">{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="m-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Roll Number / Staff ID
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 22UCS045 or HOD-CS-01"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full pl-3 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Quick Preset Hints */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-xl text-[11px] text-amber-950 space-y-1">
            <span className="font-bold block text-gobi-maroon">Quick Test Credentials:</span>
            <div className="font-mono text-[10px] text-slate-600">
              ID: <strong>{identifier}</strong> • Password: <strong>password123</strong>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : `Log In to ${portals.find(p=>p.key===portalTab)?.label}`}</span>
            <ArrowRight className="w-4 h-4 text-gobi-gold" />
          </button>

        </form>

        <div className="p-3 bg-slate-50 border-t border-slate-100 text-center text-[10px] text-slate-400">
          Protected by GASC JWT & Role-Based Security • Estd 1968
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
