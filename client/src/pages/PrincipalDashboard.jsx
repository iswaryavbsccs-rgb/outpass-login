import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { outpassAPI } from '../services/api';
import { ALL_GASC_DEPARTMENTS } from '../utils/departments';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import DigitalSignatureModal from '../components/DigitalSignatureModal';
import ApprovalTimeline from '../components/ApprovalTimeline';
import { formatDate, formatTime } from '../utils/helpers';
import { ShieldCheck, Award, Clock, CheckCircle2, XCircle, Building2, Eye, Search, Filter, FileText } from 'lucide-react';

const PrincipalDashboard = () => {
  const { user, showToast } = useAuth();
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [digitalSignature, setDigitalSignature] = useState('');

  // Filtering & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING_PRINCIPAL');
  const [deptFilter, setDeptFilter] = useState('ALL');

  const fetchPrincipalQueue = async () => {
    setLoading(true);
    try {
      const res = await outpassAPI.getAll();
      setOutpasses(res.data || []);
    } catch (err) {
      showToast('Failed to fetch Principal executive queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrincipalQueue();
  }, [user]);

  const handlePrincipalDecision = async (decision) => {
    if (!selectedPass) return;

    if (decision === 'REJECTED' && (!remarks || !remarks.trim())) {
      showToast('Mandatory remarks are required when rejecting an executive outpass sanction.', 'error');
      return;
    }

    setActionLoading(true);
    try {
      await outpassAPI.principalReview(selectedPass.outpassId, {
        decision,
        remarks: remarks.trim(),
        signature: digitalSignature || `${user?.name || 'Dr. V. Thiagarasu'} [Principal Executive Seal - GASC 1968]`,
      });
      showToast(
        `Outpass ${selectedPass.outpassId} ${decision === 'APPROVED' ? 'sanctioned with final QR gate pass' : 'denied'} by Executive Principal`,
        'success'
      );
      setSelectedPass(null);
      setRemarks('');
      setDigitalSignature('');
      fetchPrincipalQueue();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredList = outpasses.filter((item) => {
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'PENDING_PRINCIPAL' && !(item.status === 'PENDING_PRINCIPAL' || item.status === 'Pending Principal Approval')) return false;
      if (statusFilter !== 'PENDING_PRINCIPAL' && item.status !== statusFilter) return false;
    }
    if (deptFilter !== 'ALL' && item.department !== deptFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.outpassId.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q) ||
        item.rollNumber.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const principalPendingCount = outpasses.filter((o) => o.status === 'PENDING_PRINCIPAL' || o.status === 'Pending Principal Approval').length;
  const approvedTotal = outpasses.filter((o) => ['APPROVED', 'Approved', 'CHECKED_OUT', 'CHECKED_IN'].includes(o.status)).length;
  const rejectedTotal = outpasses.filter((o) => ['REJECTED', 'Rejected by Principal', 'Rejected by HOD'].includes(o.status)).length;

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-gobi-darkMaroon to-slate-900 text-white p-6 rounded-3xl shadow-xl border border-gobi-gold/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Executive Principal Portal
          </span>
          <h2 className="text-2xl font-extrabold text-white font-heading">
            {user?.name || 'Dr. V. Thiagarasu'}
          </h2>
          <p className="text-xs text-amber-200 mt-1">
            Principal & Head of Institution • Gobi Arts & Science College (Autonomous, Estd 1968)
          </p>
        </div>

        <div className="flex items-center gap-2 bg-gobi-gold text-slate-950 px-4 py-2 rounded-2xl text-xs font-extrabold shadow-lg">
          <Award className="w-4 h-4 text-gobi-maroon" />
          <span>{principalPendingCount} Executive Sanctions Awaiting</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Awaiting Principal Sanction"
          value={principalPendingCount}
          subtitle="Pending Principal Queue"
          icon={Clock}
          color="bg-amber-500 text-white"
        />
        <StatCard
          title="Campus Total Requisitions"
          value={outpasses.length}
          subtitle="All Departments Combined"
          icon={FileText}
          color="bg-gobi-maroon text-white"
        />
        <StatCard
          title="Final Sanctioned Passes"
          value={approvedTotal}
          subtitle="Active QR Gate Passes"
          icon={ShieldCheck}
          color="bg-emerald-600 text-white"
        />
        <StatCard
          title="Executive Denials"
          value={rejectedTotal}
          subtitle="Sanction Rejected"
          icon={XCircle}
          color="bg-rose-600 text-white"
        />
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gobi-maroon" />
            <span>Principal Special Executive Queue ({filteredList.length})</span>
          </h3>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search outpass ID / student..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon w-full sm:w-44"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="PENDING_PRINCIPAL">Pending Principal</option>
              <option value="ALL">All Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none w-36 sm:w-44 truncate"
            >
              <option value="ALL">All Departments</option>
              {ALL_GASC_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading Principal executive queue..." />
        ) : filteredList.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">Executive Queue Clear!</p>
            <p className="text-xs text-slate-400 mt-1">There are no outpasses awaiting Principal executive approval matching the current filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => (
              <div key={item._id} className="p-6 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-xs text-gobi-maroon bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                      {item.outpassId}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900">
                      {item.studentName} ({item.rollNumber})
                    </span>
                    <span className="text-xs font-bold text-white bg-slate-900 px-2.5 py-0.5 rounded-full">
                      {item.department}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    <strong>Reason:</strong> {item.reason} • <strong>Destination:</strong> {item.destination}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                    <span>Departure: <strong>{formatDate(item.departureTime)} {formatTime(item.departureTime)}</strong></span>
                    <span>Expected Return: <strong>{formatDate(item.expectedReturnTime)} {formatTime(item.expectedReturnTime)}</strong></span>
                    <span className="text-emerald-700 font-bold">
                      ✓ HOD Approved ({item.hodApproval?.approvedBy || 'HOD'})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedPass(item)}
                    className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-2xl shadow transition-all hover:scale-105 flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4 text-gobi-gold" />
                    <span>Executive Review & Sign</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Decision Modal */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold font-heading">Principal Executive Sanction & Digital Seal</h3>
                <p className="text-xs text-amber-200">{selectedPass.outpassId} • {selectedPass.studentName}</p>
              </div>
              <button onClick={() => setSelectedPass(null)} className="text-slate-400 hover:text-white text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-800 flex-1">
              
              {/* Student Summary */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name & Roll</span>
                    <span className="font-extrabold text-slate-900 text-sm">{selectedPass.studentName} ({selectedPass.rollNumber})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Department / Class</span>
                    <span className="font-bold text-gobi-maroon">{selectedPass.department} ({selectedPass.classGroup})</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">HOD Endorsement</span>
                    <span className="font-bold text-emerald-700">✓ Approved by {selectedPass.hodApproval?.approvedBy}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">HOD Signature Stamp</span>
                    <span className="font-mono text-gobi-maroon font-bold">{selectedPass.hodApproval?.signature || 'HOD Stamp'}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">HOD Remarks</span>
                  <p className="font-medium text-slate-800 mt-0.5">{selectedPass.hodApproval?.remarks || 'Approved at department level.'}</p>
                </div>
              </div>

              {/* Approval Timeline */}
              <ApprovalTimeline outpass={selectedPass} />

              {/* Principal Signature Stamp */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gobi-maroon text-xs flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-gobi-gold" />
                    <span>Executive Principal Digital Seal</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSignatureModalOpen(true)}
                    className="px-3 py-1 bg-gobi-maroon text-white font-bold rounded-lg text-[10px] hover:bg-gobi-lightMaroon shadow-sm"
                  >
                    Change Executive Seal
                  </button>
                </div>

                <div className="p-3 bg-white rounded-xl border border-amber-300 font-mono text-xs font-bold text-slate-900">
                  {digitalSignature || `${user?.name || 'Dr. V. Thiagarasu'} [Principal Executive Seal - GASC 1968]` }
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Principal Executive Remarks <span className="text-rose-500">(Mandatory if rejecting)</span>
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Executive sanction notes..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handlePrincipalDecision('REJECTED')}
                  disabled={actionLoading}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Deny Sanction</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePrincipalDecision('APPROVED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-gobi-gold" />
                  <span>Executive Sanction & Generate QR Gate Pass</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Signature Modal */}
      <DigitalSignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        userName={user?.name || 'Dr. V. Thiagarasu'}
        userRole="principal"
        onApplySignature={(sig) => setDigitalSignature(sig)}
      />

    </div>
  );
};

export default PrincipalDashboard;
