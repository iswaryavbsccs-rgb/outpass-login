import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatDate, formatTime } from '../utils/helpers';
import StatusBadge from './StatusBadge';
import { Download, Printer, ShieldCheck, Clock, MapPin, Phone, Building2, User, Award, CheckCircle2 } from 'lucide-react';

const GatePassCard = ({ outpass, onClose }) => {
  if (!outpass) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const input = document.getElementById('printable-gate-pass');
    if (!input) return;
    try {
      const canvas = await html2canvas(input, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`GASC_Outpass_${outpass.outpassId || 'Approved'}.pdf`);
    } catch (err) {
      console.error('PDF Generation error, fallback to print:', err);
      window.print();
    }
  };

  const isSanctioned = outpass.status === 'APPROVED' || outpass.status === 'Approved' || outpass.status === 'CHECKED_OUT' || outpass.status === 'CHECKED_IN';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden relative animate-in fade-in zoom-in duration-200">
        
        {/* Top Control Bar */}
        <div className="bg-slate-900 px-6 py-3 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-2 text-xs font-bold text-gobi-gold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-gobi-gold" />
            <span>Official Gate Pass & Institutional Voucher</span>
          </div>
          <div className="flex items-center gap-2">
            {isSanctioned && (
              <>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-gobi-gold hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl transition-colors shadow-md"
                >
                  <Download className="w-4 h-4 text-slate-950" />
                  <span>Download Outpass PDF</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white text-xs font-bold rounded-xl transition-colors shadow-md"
                >
                  <Printer className="w-4 h-4 text-gobi-gold" />
                  <span>Print</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-lg font-bold px-2 py-0.5 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Pass Container */}
        <div id="printable-gate-pass" className="p-8 bg-white relative">
          
          {/* Header Banner */}
          <div className="border-b-2 border-gobi-maroon pb-4 mb-5 text-center relative">
            <div className="inline-block px-3 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-widest mb-1">
              Gobi Arts & Science College (Autonomous)
            </div>
            <h2 className="text-2xl font-extrabold text-gobi-maroon font-heading tracking-tight">
              OFFICIAL STUDENT GATE PASS & PERMIT
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Gobichettipalayam - 638 453 • Affiliated to Bharathiar University (Estd. 1968) • NAAC A Grade
            </p>

            <div className="mt-4 flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Outpass Voucher Serial No.</span>
                <span className="text-lg font-extrabold text-slate-900 font-mono tracking-wider">
                  {outpass.outpassId}
                </span>
              </div>
              <div>
                <StatusBadge status={outpass.status} />
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            
            {/* Left QR Code & Serial */}
            <div className="sm:col-span-1 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="p-2 bg-white rounded-xl shadow-md border border-slate-200 mb-3">
                <QRCodeSVG
                  value={outpass.qrCodeData || `GASC-VERIFY:${outpass.outpassId}:${outpass.rollNumber}:${outpass.status}`}
                  size={130}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <span className="text-[10px] font-bold text-slate-500 font-mono">Scan at Gate Terminal</span>
              <span className="text-xs font-bold text-gobi-maroon mt-1">
                {outpass.outpassType}
              </span>
            </div>

            {/* Right Student Details */}
            <div className="sm:col-span-2 space-y-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Student Name & Roll Number</span>
                <h3 className="text-base font-extrabold text-slate-900 font-heading">
                  {outpass.studentName}
                </h3>
                <p className="text-xs font-bold text-gobi-maroon">
                  {outpass.rollNumber} • {outpass.department} ({outpass.classGroup || '3rd Year B.Sc CS'})
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Parent / Guardian Name</span>
                  <span className="font-bold text-slate-900">{outpass.parentName || 'R. Kaliappan'}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Parent Contact Phone</span>
                  <span className="font-semibold text-emerald-700 font-mono flex items-center gap-1">
                    <Phone className="w-3 h-3 text-emerald-600" />
                    {outpass.parentContact}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Destination Address & Purpose</span>
                <p className="text-xs font-medium text-slate-800 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200">
                  <MapPin className="w-3.5 h-3.5 text-gobi-maroon inline mr-1" />
                  <strong>{outpass.destination}:</strong> {outpass.reason}
                </p>
              </div>
            </div>

          </div>

          {/* Departure & Expected Return Schedule */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-900 text-white rounded-2xl mb-6">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-300 block">Sanctioned Departure Schedule</span>
              <div className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-gobi-gold" />
                <span>{formatDate(outpass.departureTime)} at {formatTime(outpass.departureTime)}</span>
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-300 block">Expected Campus Return</span>
              <div className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-gobi-gold" />
                <span>{formatDate(outpass.expectedReturnTime)} at {formatTime(outpass.expectedReturnTime)}</span>
              </div>
            </div>
          </div>

          {/* Official Digital Signatures Section */}
          <div className="grid grid-cols-2 gap-4 border-t-2 border-slate-200 pt-4 text-xs">
            
            {/* HOD Digital Signature */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                Head of Department (HOD) Digital Signature
              </span>
              <div className="font-bold text-slate-900 text-xs font-heading">
                {outpass.hodApproval?.approvedBy || 'Dr. A. V. Ramasamy (HOD)'}
              </div>
              <div className="text-[10px] text-gobi-maroon font-mono font-bold bg-amber-50 p-1.5 rounded border border-amber-200">
                {outpass.hodApproval?.signature || 'Dr. A. V. Ramasamy [HOD Digital Seal]'}
              </div>
              <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>Sanctioned on {formatDate(outpass.hodApproval?.approvedAt || outpass.createdAt)}</span>
              </div>
            </div>

            {/* Principal Digital Signature */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                Executive Principal Digital Signature
              </span>
              <div className="font-bold text-slate-900 text-xs font-heading">
                {outpass.principalApproval?.approvedBy || 'Dr. V. Thiagarasu (Principal)'}
              </div>
              <div className="text-[10px] text-gobi-maroon font-mono font-bold bg-amber-50 p-1.5 rounded border border-amber-200">
                {outpass.principalApproval?.signature || 'Dr. V. Thiagarasu [Principal Executive Seal]'}
              </div>
              <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 pt-0.5">
                <Award className="w-3 h-3 text-gobi-gold" />
                <span>Final Executive Sanction Granted</span>
              </div>
            </div>

          </div>

          {/* Footer Security Stamp */}
          <div className="mt-6 text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
            Gobi Arts & Science College Gate Control System • Valid only with authentic QR Code scan at Main Entrance Gate
          </div>

        </div>

      </div>
    </div>
  );
};

export default GatePassCard;
