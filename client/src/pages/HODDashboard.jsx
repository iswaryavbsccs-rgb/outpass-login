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
import { Building2, CheckSquare, Clock, CheckCircle2, XCircle, Phone, Filter, Search, Award, Eye, ShieldCheck, ArrowRight } from 'lucide-react';

const HODDashboard = () => {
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
  const [statusFilter, setStatusFilter] = useState('PENDING_HOD');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');

  const fetchHODQueue = async () => {
    setLoading(true);
    try {
      const res = await outpassAPI.getAll();
      setOutpasses(res.data || []);
    } catch (err) {
      showToast('Failed to fetch HOD approval queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHODQueue();
  }, [user]);

  const handleHODDecision = async (decision) => {
    if (!selectedPass) return;

    if (decision === 'REJECTED' && (!remarks || !remarks.trim())) {
      showToast('Mandatory remarks are required when rejecting an outpass requisition.', 'error');
      return;
    }

    setActionLoading(true);
    try {
      await outpassAPI.hodReview(selectedPass.outpassId, {
        decision,
        remarks: remarks.trim(),
        signature: digitalSignature || `${user?.name || 'Dr. A. V. Ramasamy'} [HOD Digital Signature - ${new Date().toLocaleDateString()}]`,
      });
      showToast(
        `Outpass ${selectedPass.outpassId} ${decision === 'APPROVED' ? 'approved & forwarded to Principal' : 'rejected'} by HOD`,
        'success'
      );
      setSelectedPass(null);
      setRemarks('');
      setDigitalSignature('');
      fetchHODQueue();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Dynamic Filtering & Sorting
  const filteredList = outpasses.filter((item) => {
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'PENDING_HOD' && !(item.status === 'PENDING_HOD' || item.status === 'Pending HOD Approval')) return false;
      if (statusFilter !== 'PENDING_HOD' && item.status !== statusFilter) return false;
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
  }).sort((a, b) => {
    if (sortOrder === 'NEWEST') return new Date(b.createdAt) - new Date(a.createdAt);
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

  const hodPendingCount = outpasses.filter((o) => o.status === 'PENDING_HOD' || o.status === 'Pending HOD Approval').length;
  const approvedTotal = outpasses.filter((o) => ['APPROVED', 'Approved', 'PENDING_PRINCIPAL', 'Pending Principal Approval', 'CHECKED_OUT', 'CHECKED_IN'].includes(o.status)).length;
  const rejectedTotal = outpasses.filter((o) => ['REJECTED', 'Rejected by HOD', 'Rejected by Principal'].includes(o.status)).length;

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Head of Department (HOD) Approval Portal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            {user?.name || 'Dr. A. V. Ramasamy'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Department: <strong className="text-gobi-maroon">{user?.department || 'B.Sc. Computer Science (B.Sc CS)'}</strong> • Gobi Arts & Science College
          </p>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200 text-amber-900 text-xs font-bold shadow-sm">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>{hodPendingCount} Requisitions Pending HOD Sanction</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Awaiting HOD Sanction"
          value={hodPendingCount}
          subtitle="Pending HOD Queue"
          icon={Clock}
          color="bg-amber-500 text-white"
        />
        <StatCard
          title="Total Requisitions"
          value={outpasses.length}
          subtitle="Department Log"
          icon={Building2}
          color="bg-gobi-maroon text-white"
        />
        <StatCard
          title="Forwarded / Approved"
          value={approvedTotal}
          subtitle="Passed to Principal"
          icon={CheckCircle2}
          color="bg-emerald-600 text-white"
        />
        <StatCard
          title="Rejected Requisitions"
          value={rejectedTotal}
          subtitle="Sanction Denied"
          icon={XCircle}
          color="bg-rose-600 text-white"
        />
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Controls Bar */}
        <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Building2 className="w-5 h-5 text-gobi-maroon" />
            <span>Department Outpass Requisitions ({filteredList.length})</span>
          </h3>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search */}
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

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="PENDING_HOD">Pending HOD</option>
              <option value="ALL">All Statuses</option>
              <option value="PENDING_PRINCIPAL">Pending Principal</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            {/* Department Filter */}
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

        {/* List Content */}
        {loading ? (
          <LoadingSpinner label="Loading HOD approval queue..." />
        ) : filteredList.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No matching outpasses!</p>
            <p className="text-xs text-slate-400 mt-1">There are no outpass requisitions matching the current filter criteria.</p>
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
                      Parent: {item.parentName} ({item.parentContact})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedPass(item)}
                    className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-2xl shadow transition-all hover:scale-105 flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4 text-gobi-gold" />
                    <span>Review & Sign</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold font-heading">HOD Departmental Sanction & Sign</h3>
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
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Parent Name & Contact</span>
                    <span className="font-bold text-slate-900">{selectedPass.parentName} ({selectedPass.parentContact})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Parent Details</span>
                    <span className="font-medium text-slate-700">{selectedPass.parentDetails}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Destination & Reason</span>
                  <p className="font-medium text-slate-800 mt-0.5">
                    <strong>{selectedPass.destination}:</strong> {selectedPass.reason}
                  </p>
                </div>
              </div>

              {/* Timeline Component */}
              <ApprovalTimeline outpass={selectedPass} />

              {/* Digital Signature Selection */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gobi-maroon text-xs flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-gobi-gold" />
                    <span>HOD Digital Signature Stamp</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSignatureModalOpen(true)}
                    className="px-3 py-1 bg-gobi-maroon text-white font-bold rounded-lg text-[10px] hover:bg-gobi-lightMaroon shadow-sm"
                  >
                    Change Signature Style
                  </button>
                </div>

                <div className="p-3 bg-white rounded-xl border border-amber-300 font-mono text-xs font-bold text-slate-900">
                  {digitalSignature || `${user?.name || 'Dr. A. V. Ramasamy'} [Official HOD Seal - GASC]` }
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  HOD Endorsement Remarks <span className="text-rose-500">(Mandatory if rejecting)</span>
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add departmental remarks or rejection reason..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleHODDecision('REJECTED')}
                  disabled={actionLoading}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject Requisition</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleHODDecision('APPROVED')}
                  disabled={actionLoading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Forward to Principal</span>
                  <ArrowRight className="w-4 h-4 text-gobi-gold" />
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
        userName={user?.name || 'Dr. A. V. Ramasamy'}
        userRole="hod"
        onApplySignature={(sig) => setDigitalSignature(sig)}
      />

    </div>
  );
};

export default HODDashboard;
