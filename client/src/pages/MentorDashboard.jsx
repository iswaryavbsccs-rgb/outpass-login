import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { outpassAPI } from '../services/api';
import { ALL_GASC_DEPARTMENTS } from '../utils/departments';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatTime } from '../utils/helpers';
import { CheckSquare, Clock, CheckCircle2, XCircle, Phone, PhoneCall, Filter, UserCheck, Building2 } from 'lucide-react';

const MentorDashboard = () => {
  const { user, showToast } = useAuth();
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [parentCallDone, setParentCallDone] = useState(false);
  const [parentNotes, setParentNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState('ALL');

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await outpassAPI.getAll();
      setOutpasses(res.data || []);
    } catch (err) {
      showToast('Failed to fetch tutor approval queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [user]);

  const handleDecision = async (decision) => {
    if (!selectedRequest) return;

    if (decision === 'APPROVED' && !parentCallDone) {
      showToast('Please verify parent phone call before approving student outpass', 'error');
      return;
    }

    setActionLoading(true);
    try {
      await outpassAPI.tutorReview(selectedRequest.outpassId, {
        decision,
        remarks: reviewRemarks,
        parentVerified: parentCallDone,
        parentVerificationNotes: parentNotes,
      });
      showToast(`Outpass ${selectedRequest.outpassId} ${decision === 'APPROVED' ? 'approved' : 'rejected'} successfully`, 'success');
      setSelectedRequest(null);
      setReviewRemarks('');
      setParentCallDone(false);
      setParentNotes('');
      fetchQueue();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingQueue = outpasses.filter((o) => {
    if (o.status !== 'PENDING_TUTOR') return false;
    if (selectedDepartmentFilter !== 'ALL' && o.department !== selectedDepartmentFilter) return false;
    return true;
  });

  const processedList = outpasses.filter((o) => o.status !== 'PENDING_TUTOR');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Class Advisor / Tutor Approval Portal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            {user?.name || 'Dr. M. Senthilkumar'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Department: <strong className="text-gobi-maroon">{user?.department || 'B.Sc. Computer Science (B.Sc CS)'}</strong> • Gobi Arts & Science College
          </p>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200 text-amber-900 text-xs font-bold">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>{pendingQueue.length} Pending Approval Requests</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Awaiting My Approval"
          value={pendingQueue.length}
          subtitle="Requires Parent Call Check"
          icon={Clock}
          color="bg-amber-500 text-white"
        />
        <StatCard
          title="Processed Requests"
          value={processedList.length}
          subtitle="Tutor Sanctions Log"
          icon={CheckSquare}
          color="bg-gobi-maroon text-white"
        />
        <StatCard
          title="Parent Call Checks"
          value={outpasses.filter((o) => o.parentVerified).length}
          subtitle="Verified Telephonically"
          icon={PhoneCall}
          color="bg-blue-600 text-white"
        />
      </div>

      {/* Pending Applications Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-gobi-maroon" />
            <span>Pending Student Requisitions Queue ({pendingQueue.length})</span>
          </h3>

          {/* Department Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedDepartmentFilter}
              onChange={(e) => setSelectedDepartmentFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-gobi-maroon w-full sm:w-64"
            >
              <option value="ALL">All GASC Departments</option>
              {ALL_GASC_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading pending student outpasses..." />
        ) : pendingQueue.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">All caught up!</p>
            <p className="text-xs text-slate-400 mt-1">There are currently no pending outpass requests awaiting your tutor verification in this department filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingQueue.map((item) => (
              <div key={item._id} className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                {/* Left Info */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-xs text-gobi-maroon bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                      {item.outpassId}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900">
                      {item.studentName} ({item.rollNumber})
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-gobi-gold">
                      {item.department}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {item.outpassType}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    <strong>Reason:</strong> {item.reason} • <strong>Destination:</strong> {item.destination}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                    <span>Departure: <strong>{formatDate(item.departureTime)} {formatTime(item.departureTime)}</strong></span>
                    <span>Expected Return: <strong>{formatDate(item.expectedReturnTime)} {formatTime(item.expectedReturnTime)}</strong></span>
                    <span className="text-blue-700 font-bold flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-blue-600" />
                      Parent: {item.parentContact}
                    </span>
                  </div>
                </div>

                {/* Right Review Button */}
                <button
                  onClick={() => {
                    setSelectedRequest(item);
                    setParentCallDone(item.parentVerified || false);
                    setParentNotes(item.parentVerificationNotes || '');
                  }}
                  className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-2xl shadow transition-all hover:scale-105 shrink-0"
                >
                  Verify & Process
                </button>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading">Review Student Outpass Requisition</h3>
                <p className="text-xs text-slate-400">{selectedRequest.outpassId} • {selectedRequest.studentName}</p>
              </div>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-white text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-800">
              
              {/* Student Summary */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name</span>
                    <span className="font-extrabold text-slate-900 text-sm">{selectedRequest.studentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Roll Number / Dept</span>
                    <span className="font-bold text-gobi-maroon">{selectedRequest.rollNumber} ({selectedRequest.department})</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Destination & Reason</span>
                  <p className="font-medium text-slate-800 mt-0.5">
                    <strong>{selectedRequest.destination}:</strong> {selectedRequest.reason}
                  </p>
                </div>
              </div>

              {/* Mandatory Parent Telephonic Call Check */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-gobi-maroon font-bold text-xs">
                  <PhoneCall className="w-4 h-4 text-gobi-gold" />
                  <span>Mandatory Parent Telephonic Verification</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Call Parent at <strong className="text-slate-900 font-mono text-xs">{selectedRequest.parentContact}</strong> to confirm outpass sanction.
                </p>

                <label className="flex items-center gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-amber-200 shadow-sm">
                  <input
                    type="checkbox"
                    checked={parentCallDone}
                    onChange={(e) => setParentCallDone(e.target.checked)}
                    className="w-4 h-4 text-gobi-maroon rounded focus:ring-gobi-maroon"
                  />
                  <span className="font-bold text-slate-900 text-xs">
                    I have telephonically spoken with parent & confirmed reason.
                  </span>
                </label>

                <input
                  type="text"
                  placeholder="Optional parent call notes (e.g. Spoke with father R. Kaliappan at 10:30 AM)..."
                  value={parentNotes}
                  onChange={(e) => setParentNotes(e.target.value)}
                  className="w-full p-2.5 bg-white border border-amber-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>

              {/* Tutor Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tutor Review Remarks
                </label>
                <textarea
                  rows={2}
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                  placeholder="Add any specific conditions or instructions..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>

              {/* Decision Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleDecision('REJECTED')}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject Outpass</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision('APPROVED')}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve Outpass</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MentorDashboard;
