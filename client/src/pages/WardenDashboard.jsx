import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { outpassAPI } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatTime } from '../utils/helpers';
import { Building2, ShieldCheck, CheckCircle2, XCircle, Clock, Users, ArrowUpRight } from 'lucide-react';

const WardenDashboard = () => {
  const { user, showToast } = useAuth();
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchWardenQueue = async () => {
    setLoading(true);
    try {
      const res = await outpassAPI.getAll();
      setOutpasses(res.data || []);
    } catch (err) {
      showToast('Failed to fetch warden sanction queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWardenQueue();
  }, [user]);

  const handleWardenAction = async (decision) => {
    if (!selectedPass) return;
    setActionLoading(true);
    try {
      await outpassAPI.wardenReview(selectedPass.outpassId, {
        decision,
        remarks,
      });
      showToast(`Outpass ${selectedPass.outpassId} ${decision === 'APPROVED' ? 'sanctioned' : 'rejected'} by Warden`, 'success');
      setSelectedPass(null);
      setRemarks('');
      fetchWardenQueue();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const wardenPending = outpasses.filter((o) => o.status === 'PENDING_WARDEN');
  const currentlyOutsideHostel = outpasses.filter((o) => o.status === 'CHECKED_OUT');
  const totalSanctionedToday = outpasses.filter((o) => ['APPROVED', 'CHECKED_OUT'].includes(o.status)).length;

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Hostel Administration & Warden Portal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            {user?.name || 'Prof. K. Shanmugam'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Chief Warden • Gobi Arts & Science College Hostels (Bharathiar Block A & Kasturba Block B)
          </p>
        </div>

        <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-2xl border border-purple-200 text-purple-900 text-xs font-bold">
          <Building2 className="w-4 h-4 text-purple-600" />
          <span>{wardenPending.length} Awaiting Warden Sanction</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pending Warden Sanction"
          value={wardenPending.length}
          subtitle="Tutor Approved Queue"
          icon={Clock}
          color="bg-amber-500 text-white"
        />
        <StatCard
          title="Students Outside Campus"
          value={currentlyOutsideHostel.length}
          subtitle="Checked-Out Hostellers"
          icon={ArrowUpRight}
          color="bg-purple-600 text-white"
        />
        <StatCard
          title="Gate Passes Issued Today"
          value={totalSanctionedToday}
          subtitle="Active Valid Passes"
          icon={ShieldCheck}
          color="bg-emerald-600 text-white"
        />
      </div>

      {/* Warden Queue Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Building2 className="w-5 h-5 text-gobi-maroon" />
            <span>Hostel Outpass Sanction Queue ({wardenPending.length})</span>
          </h3>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading hostel outpass queue..." />
        ) : wardenPending.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">Hostel Queue Clear!</p>
            <p className="text-xs text-slate-400 mt-1">All tutor-approved hostel outpasses have been processed.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {wardenPending.map((item) => (
              <div key={item._id} className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-xs text-gobi-maroon bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">
                      {item.outpassId}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900">
                      {item.studentName} ({item.rollNumber})
                    </span>
                    <span className="text-xs font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full">
                      {item.hostelBlock} ({item.roomNumber})
                    </span>
                  </div>

                  <p className="text-xs text-slate-700">
                    <strong>Outpass Type:</strong> {item.outpassType} • <strong>Reason:</strong> {item.reason}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span>Departure: <strong>{formatDate(item.departureTime)} {formatTime(item.departureTime)}</strong></span>
                    <span>Expected Return: <strong>{formatDate(item.expectedReturnTime)} {formatTime(item.expectedReturnTime)}</strong></span>
                    <span className="text-emerald-700 font-bold">
                      ✓ Tutor Verified ({item.tutorApproval?.approvedBy || 'Tutor'})
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedPass(item)}
                  className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-2xl shadow transition-all hover:scale-105 shrink-0"
                >
                  Sanction Pass
                </button>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Decision Modal */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading">Hostel Gate Sanction</h3>
                <p className="text-xs text-slate-400">{selectedPass.outpassId} • {selectedPass.studentName}</p>
              </div>
              <button onClick={() => setSelectedPass(null)} className="text-slate-400 hover:text-white text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-800">
              
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Student / Room</span>
                  <span className="font-bold text-slate-900">{selectedPass.studentName} ({selectedPass.roomNumber})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Tutor Approval Status</span>
                  <span className="font-bold text-emerald-700">✓ Sanctioned by {selectedPass.tutorApproval?.approvedBy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Parent Verified</span>
                  <span className="font-bold text-blue-700">{selectedPass.parentVerified ? '✓ Yes' : 'Pending'}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Warden Sanction Remarks
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Hostel departure sanction notes..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleWardenAction('REJECTED')}
                  disabled={actionLoading}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-colors"
                >
                  Reject Sanction
                </button>

                <button
                  type="button"
                  onClick={() => handleWardenAction('APPROVED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-colors"
                >
                  Issue Digital Gate Pass
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default WardenDashboard;
