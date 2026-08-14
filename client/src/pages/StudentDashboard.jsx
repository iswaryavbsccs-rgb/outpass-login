import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { outpassAPI } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import GatePassCard from '../components/GatePassCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import ApprovalTimeline from '../components/ApprovalTimeline';
import { formatDate, formatTime } from '../utils/helpers';
import { PlusCircle, QrCode, FileText, CheckCircle, Clock, Search, Filter, Ban, Building2, Eye, ShieldCheck } from 'lucide-react';

const StudentDashboard = () => {
  const { user, setActiveTab, showToast } = useAuth();
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);
  const [selectedTimelinePass, setSelectedTimelinePass] = useState(null);
  const [cancelPassId, setCancelPassId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchOutpasses = async () => {
    setLoading(true);
    try {
      const res = await outpassAPI.getAll();
      setOutpasses(res.data || []);
    } catch (err) {
      showToast('Failed to fetch outpasses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutpasses();
    // Auto refresh status every 10 seconds
    const interval = setInterval(fetchOutpasses, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const handleCancelPass = async () => {
    if (!cancelPassId) return;
    try {
      await outpassAPI.cancel(cancelPassId);
      showToast('Outpass cancelled successfully', 'success');
      fetchOutpasses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel outpass', 'error');
    } finally {
      setCancelPassId(null);
    }
  };

  const activeSanctionedPass = outpasses.find(
    (o) => o.status === 'APPROVED' || o.status === 'Approved' || o.status === 'CHECKED_OUT'
  );

  const totalApproved = outpasses.filter((o) =>
    ['APPROVED', 'Approved', 'CHECKED_OUT', 'CHECKED_IN'].includes(o.status)
  ).length;
  const totalPending = outpasses.filter((o) => 
    o.status.startsWith('PENDING') || o.status.startsWith('Pending')
  ).length;

  const filteredList = outpasses.filter((o) => {
    if (filterStatus !== 'ALL' && o.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        o.outpassId.toLowerCase().includes(q) ||
        o.destination.toLowerCase().includes(q) ||
        o.reason.toLowerCase().includes(q) ||
        (o.department && o.department.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            GASC Student Outpass Portal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Welcome back, {user?.name}!
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Roll No: <strong className="text-gobi-maroon">{user?.identifier}</strong> • {user?.department} ({user?.yearOfStudy || '3rd Year B.Sc CS'})
          </p>
        </div>

        <button
          onClick={() => setActiveTab('apply')}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-sm rounded-2xl shadow-lg transition-all hover:scale-[1.02] shrink-0"
        >
          <PlusCircle className="w-5 h-5 text-gobi-gold" />
          <span>Apply New Outpass</span>
        </button>
      </div>

      {/* Active Sanctioned Gate Pass Banner */}
      {activeSanctionedPass && (
        <div className="bg-gradient-to-r from-slate-900 via-gobi-darkMaroon to-slate-900 text-white p-6 rounded-3xl shadow-xl border border-gobi-gold/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">
              <CheckCircle className="w-4 h-4" />
              <span>ACTIVE SANCTIONED GATE PASS AVAILABLE</span>
            </div>
            <h3 className="text-lg font-bold font-heading">
              {activeSanctionedPass.outpassType} — {activeSanctionedPass.outpassId}
            </h3>
            <p className="text-xs text-amber-200">
              Department: <strong>{activeSanctionedPass.department}</strong> • Destination: <strong>{activeSanctionedPass.destination}</strong>
            </p>
          </div>

          <button
            onClick={() => setSelectedPass(activeSanctionedPass)}
            className="flex items-center gap-2 px-6 py-3 bg-gobi-gold hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg transition-all hover:scale-105"
          >
            <QrCode className="w-4 h-4" />
            <span>View & Print Gate Pass QR</span>
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Gate Passes"
          value={activeSanctionedPass ? 1 : 0}
          subtitle="Sanctioned & Ready"
          icon={QrCode}
          color="bg-emerald-600 text-white"
        />
        <StatCard
          title="Pending Approvals"
          value={totalPending}
          subtitle="HOD / Principal Queue"
          icon={Clock}
          color="bg-amber-500 text-white"
        />
        <StatCard
          title="Total Approved"
          value={totalApproved}
          subtitle="Historical Approvals"
          icon={FileText}
          color="bg-gobi-maroon text-white"
        />
      </div>

      {/* Outpass Table Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-900 font-heading">
            My Outpass Requisitions & Lifecycle History
          </h3>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search outpass ID / destination..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon w-full sm:w-48"
              />
            </div>

            {/* Filter Dropdown */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_HOD">Pending HOD</option>
              <option value="PENDING_PRINCIPAL">Pending Principal</option>
              <option value="APPROVED">Approved</option>
              <option value="CHECKED_OUT">Checked-Out</option>
              <option value="CHECKED_IN">Checked-In</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <LoadingSpinner label="Loading student outpasses..." />
        ) : filteredList.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No outpass records found.</p>
            <p className="text-xs text-slate-400 mt-1">Apply for a local or home visit outpass using the button above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                  <th className="py-3.5 px-5">Outpass ID</th>
                  <th className="py-3.5 px-5">Department & Type</th>
                  <th className="py-3.5 px-5">Destination & Reason</th>
                  <th className="py-3.5 px-5">Departure Schedule</th>
                  <th className="py-3.5 px-5">Lifecycle Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredList.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5 font-mono font-bold text-gobi-maroon">
                      {item.outpassId}
                    </td>
                    <td className="py-4 px-5 max-w-xs">
                      <div className="font-bold text-slate-900 truncate">{item.department}</div>
                      <div className="text-[11px] font-semibold text-gobi-maroon mt-0.5">{item.outpassType}</div>
                    </td>
                    <td className="py-4 px-5 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate">{item.destination}</div>
                      <div className="text-[11px] text-slate-500 truncate">{item.reason}</div>
                    </td>
                    <td className="py-4 px-5 text-slate-600">
                      {formatDate(item.departureTime)} <br />
                      <span className="text-[11px] text-slate-400 font-semibold">{formatTime(item.departureTime)}</span>
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-4 px-5 text-right space-x-2">
                      <button
                        onClick={() => setSelectedTimelinePass(item)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] rounded-lg transition-colors inline-flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5 text-gobi-maroon" />
                        <span>Timeline</span>
                      </button>

                      {['APPROVED', 'CHECKED_OUT', 'CHECKED_IN'].includes(item.status) && (
                        <button
                          onClick={() => setSelectedPass(item)}
                          className="px-3 py-1.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-[11px] rounded-lg transition-colors shadow-sm inline-flex items-center gap-1"
                        >
                          <QrCode className="w-3.5 h-3.5 text-gobi-gold" />
                          <span>QR Pass</span>
                        </button>
                      )}

                      {item.status.startsWith('PENDING') && (
                        <button
                          onClick={() => setCancelPassId(item.outpassId)}
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] rounded-lg border border-rose-200 transition-colors inline-flex items-center gap-1"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Timeline Modal */}
      {selectedTimelinePass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[85vh] flex flex-col">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between shrink-0">
              <h3 className="text-base font-bold font-heading">Outpass Approval Timeline & Signatures</h3>
              <button onClick={() => setSelectedTimelinePass(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <ApprovalTimeline outpass={selectedTimelinePass} />
            </div>
          </div>
        </div>
      )}

      {/* Printable Digital QR Gate Pass Modal */}
      {selectedPass && (
        <GatePassCard outpass={selectedPass} onClose={() => setSelectedPass(null)} />
      )}

      {/* Confirm Cancellation Modal */}
      <ConfirmModal
        isOpen={!!cancelPassId}
        title="Cancel Outpass Application"
        message={`Are you sure you want to withdraw and cancel outpass request '${cancelPassId}'?`}
        confirmText="Yes, Cancel Application"
        isDanger={true}
        onConfirm={handleCancelPass}
        onClose={() => setCancelPassId(null)}
      />

    </div>
  );
};

export default StudentDashboard;
