import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { gateAPI, outpassAPI } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import QRScannerModal from '../components/QRScannerModal';
import { formatDate, formatTime } from '../utils/helpers';
import { QrCode, Shield, ArrowUpRight, ArrowDownLeft, Clock, AlertTriangle, CheckCircle, Search } from 'lucide-react';

const SecurityDashboard = () => {
  const { user, showToast } = useAuth();
  const [gateLogs, setGateLogs] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [stats, setStats] = useState({
    currentlyOutsideCampus: 0,
    approvedWaitingExit: 0,
    checkedInToday: 0,
    lateReturnsCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadGateData = async () => {
    setLoading(true);
    try {
      const [logsRes, outpassesRes, statsRes] = await Promise.all([
        gateAPI.getLogs(),
        outpassAPI.getAll(),
        gateAPI.getStats(),
      ]);
      setGateLogs(logsRes.data || []);
      setOutpasses(outpassesRes.data || []);
      setStats(statsRes.data || {});
    } catch (err) {
      showToast('Error loading gate system logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGateData();
  }, []);

  const currentlyOutsideList = outpasses.filter((o) => o.status === 'CHECKED_OUT');

  const handleQuickCheckIn = async (outpassId) => {
    try {
      await gateAPI.recordAction({
        outpassId,
        action: 'CHECK_IN',
        remarks: 'Quick check-in recorded by Security Officer',
      });
      showToast(`Recorded Check-In for ${outpassId}`, 'success');
      loadGateData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Check-in action failed', 'error');
    }
  };

  const filteredLogs = gateLogs.filter((l) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.outpassId.toLowerCase().includes(q) ||
      l.studentRollNumber.toLowerCase().includes(q) ||
      l.studentName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Campus Main Gate Terminal
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            {user?.name || 'Gate 1 Control (S. Palanisamy)'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gobi Arts & Science College • Main Entrance Security Verification System
          </p>
        </div>

        <button
          onClick={() => setIsScannerOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-extrabold text-sm rounded-2xl shadow-xl transition-all hover:scale-105"
        >
          <QrCode className="w-5 h-5 text-gobi-gold" />
          <span>Launch QR Gate Scanner</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Currently Outside Campus"
          value={stats.currentlyOutsideCampus}
          subtitle="Checked-Out Students"
          icon={ArrowUpRight}
          color="bg-purple-600 text-white"
        />
        <StatCard
          title="Approved Waiting Exit"
          value={stats.approvedWaitingExit}
          subtitle="Valid Gate Passes"
          icon={CheckCircle}
          color="bg-emerald-600 text-white"
        />
        <StatCard
          title="Checked-In Today"
          value={stats.checkedInToday}
          subtitle="Gate Entry Count"
          icon={ArrowDownLeft}
          color="bg-blue-600 text-white"
        />
        <StatCard
          title="Overdue / Flagged"
          value={stats.lateReturnsCount}
          subtitle="Late Return Alerts"
          icon={AlertTriangle}
          color="bg-rose-600 text-white"
        />
      </div>

      {/* Currently Outside Campus Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-purple-600" />
            <span>Students Currently Outside Campus ({currentlyOutsideList.length})</span>
          </h3>
        </div>

        {currentlyOutsideList.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No students are currently checked-out of campus.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                  <th className="py-3 px-5">Outpass ID</th>
                  <th className="py-3 px-5">Student Name & Roll</th>
                  <th className="py-3 px-5">Exit Time</th>
                  <th className="py-3 px-5">Expected Return</th>
                  <th className="py-3 px-5 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {currentlyOutsideList.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-mono font-bold text-gobi-maroon">{item.outpassId}</td>
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{item.studentName} ({item.rollNumber})</td>
                    <td className="py-3.5 px-5 text-purple-700 font-medium">
                      {item.actualCheckOutTime ? formatTime(item.actualCheckOutTime) : 'Checked-Out'}
                    </td>
                    <td className="py-3.5 px-5 text-slate-700 font-semibold">{formatTime(item.expectedReturnTime)}</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleQuickCheckIn(item.outpassId)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-xl shadow transition-colors inline-flex items-center gap-1"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>Mark Check-In</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Activity Logs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Shield className="w-5 h-5 text-gobi-maroon" />
            <span>Gate Control Entry / Exit Log History</span>
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search gate logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon w-full"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading gate log activity..." />
        ) : filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">No gate transactions recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                  <th className="py-3 px-5">Timestamp</th>
                  <th className="py-3 px-5">Outpass ID</th>
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Action</th>
                  <th className="py-3 px-5">Security Guard</th>
                  <th className="py-3 px-5">Status Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 text-slate-600 font-mono">
                      {formatDate(log.timestamp)} {formatTime(log.timestamp)}
                    </td>
                    <td className="py-3 px-5 font-mono font-bold text-gobi-maroon">{log.outpassId}</td>
                    <td className="py-3 px-5 font-semibold text-slate-900">
                      {log.studentName} ({log.studentRollNumber})
                    </td>
                    <td className="py-3 px-5">
                      <span className={`inline-flex items-center gap-1 font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full ${
                        log.action === 'CHECK_OUT' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-slate-600">{log.securityOfficer}</td>
                    <td className="py-3 px-5">
                      <span className={`font-bold text-[10px] uppercase px-2 py-0.5 rounded ${
                        log.statusFlag === 'LATE_RETURN' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {log.statusFlag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onActionComplete={loadGateData}
      />

    </div>
  );
};

export default SecurityDashboard;
