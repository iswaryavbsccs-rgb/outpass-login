import React, { useState } from 'react';
import { ShieldCheck, Check, Edit3, Award, Sparkles, X } from 'lucide-react';

const DigitalSignatureModal = ({ isOpen, onClose, onApplySignature, userName, userRole }) => {
  if (!isOpen) return null;

  const defaultStamp = `${userName || (userRole === 'principal' ? 'Dr. V. Thiagarasu' : 'Dr. A. V. Ramasamy')} [Official Digital Seal - GASC]`;
  const [signatureText, setSignatureText] = useState(defaultStamp);
  const [stampStyle, setStampStyle] = useState('OFFICIAL_STAMP');

  const presetStamps = [
    { id: 'OFFICIAL_STAMP', label: 'Official Institutional Seal', text: `${userName} [Official Digital Seal - GASC 1968]` },
    { id: 'DIGITAL_SIG', label: 'Cursive Executive Signature', text: `✒️ ${userName} (Digitally Signed & Certified)` },
    { id: 'HOD_STAMP', label: 'Department Head Endorsement', text: `APPROVED BY: ${userName} (${userRole?.toUpperCase() || 'HOD'})` },
  ];

  const handleConfirm = () => {
    onApplySignature(signatureText);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold font-heading text-sm text-gobi-gold">
            <ShieldCheck className="w-5 h-5 text-gobi-gold" />
            <span>Apply Official Digital Signature</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs text-slate-800">
          
          <p className="text-slate-600 leading-relaxed">
            Attach an official digital signature & seal to this student outpass requisition. The signature will be stored immutably and displayed on the generated PDF gate pass.
          </p>

          {/* Preset Stamps */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Signature Style
            </label>
            <div className="space-y-2">
              {presetStamps.map((stamp) => (
                <button
                  key={stamp.id}
                  type="button"
                  onClick={() => {
                    setStampStyle(stamp.id);
                    setSignatureText(stamp.text);
                  }}
                  className={`w-full p-3 rounded-xl text-left border transition-all flex items-center justify-between ${
                    stampStyle === stamp.id
                      ? 'bg-amber-50 border-gobi-gold ring-2 ring-gobi-gold/30 text-gobi-maroon font-bold'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div>
                    <span className="block font-bold text-xs">{stamp.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">{stamp.text}</span>
                  </div>
                  {stampStyle === stamp.id && <Check className="w-4 h-4 text-gobi-maroon" />}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Edit Box */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Customize Signature Text
            </label>
            <input
              type="text"
              value={signatureText}
              onChange={(e) => setSignatureText(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
            />
          </div>

          {/* Signature Preview Box */}
          <div className="p-4 bg-slate-900 text-amber-200 rounded-2xl border border-amber-400/30 text-center relative overflow-hidden">
            <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1">
              Digital Signature Preview
            </div>
            <div className="font-heading font-extrabold text-sm text-gobi-gold tracking-wide py-1 border-y border-amber-400/20 my-1">
              {signatureText}
            </div>
            <div className="text-[9px] text-slate-400 font-mono">
              Gobi Arts & Science College (Autonomous) • Verified Digital Stamp
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-5 py-2.5 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold rounded-xl shadow-md flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 text-gobi-gold" />
              <span>Confirm & Apply Signature</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default DigitalSignatureModal;
