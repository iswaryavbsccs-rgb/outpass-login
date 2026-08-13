import React, { useState } from 'react';
import { gateAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { QrCode, Search, CheckCircle, AlertOctagon, ArrowUpRight, ArrowDownLeft, Clock } from 'lucide-react';

const QRScannerModal = ({ isOpen, onClose, onActionComplete }) => {
  const { showToast } = useAuth();
  const [inputCode, setInputCode] = useState('GASC-2026-0891');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  if (!isOpen) return null;

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!inputCode.trim()) return;

    setLoading(true);
    setScanResult(null);
    try {
      const res = await gateAPI.verify(inputCode);
      setScanResult(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGateAction = async (action) => {
    if (!scanResult?.outpass) return;
    setLoading(true);
    try {
      const res = await gateAPI.recordAction({
        outpassId: scanResult.outpass.outpassId,
        action,
        remarks: `Gate Terminal Action: ${action}`,
      });
      showToast(res.data.message, 'success');
      if (onActionComplete) onActionComplete();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gate action recording failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const demoPresets = ['GASC-2026-0891', '22UCS045', 'GASC-2026-0892', '23UCO089'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gobi-maroon text-gobi-gold flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-heading">Gate 1 Terminal Scanner</h3>
              <p className="text-xs text-slate-400">Scan QR Code or Enter Roll No / Outpass ID</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg font-bold px-2 py-0.5 rounded-lg hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5">
          
          {/* Preset Buttons */}
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">Quick Demo Codes:</label>
            <div className="flex flex-wrap gap-2">
              {demoPresets.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setInputCode(code);
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono rounded-lg border border-slate-200 transition-colors"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Search Form */}
          <form onSubmit={handleVerify} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Scan or type GASC-2026-XXXX..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-sm rounded-xl transition-colors shadow-md disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {/* Scan Results Container */}
          {scanResult && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              
              {/* Status Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {scanResult.valid ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <AlertOctagon className="w-5 h-5 text-rose-600" />
                  )}
                  <span className="font-extrabold text-sm text-slate-900">
                    {scanResult.message}
                  </span>
                </div>
              </div>

              {/* Details */}
              {scanResult.outpass && (
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="text-slate-400">Student:</span>
                    <span className="font-bold text-slate-900">
                      {scanResult.outpass.studentName} ({scanResult.outpass.rollNumber})
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="text-slate-400">Outpass Type:</span>
                    <span className="font-bold text-gobi-maroon">{scanResult.outpass.outpassType}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="text-slate-400">Destination:</span>
                    <span className="font-semibold text-slate-800">{scanResult.outpass.destination}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="text-slate-400">Current Status:</span>
                    <span className="font-bold text-purple-700">{scanResult.outpass.status}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {scanResult.outpass && (
                <div className="pt-2 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleGateAction('CHECK_OUT')}
                    disabled={loading || scanResult.outpass.status === 'CHECKED_OUT'}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Mark Check-Out</span>
                  </button>

                  <button
                    onClick={() => handleGateAction('CHECK_IN')}
                    disabled={loading || scanResult.outpass.status === 'CHECKED_IN'}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>Mark Check-In</span>
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default QRScannerModal;
