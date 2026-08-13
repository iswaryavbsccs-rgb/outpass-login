import React from 'react';
import { formatDate, formatTime } from '../utils/helpers';
import { CheckCircle2, Clock, XCircle, FileText, UserCheck, ShieldCheck, Building2, Award } from 'lucide-react';

const ApprovalTimeline = ({ outpass }) => {
  if (!outpass) return null;

  const isRejected = outpass.status === 'REJECTED';

  const steps = [
    {
      id: 'SUBMITTED',
      title: 'Student Outpass Requisition',
      subtitle: `Submitted by ${outpass.studentName} (${outpass.rollNumber})`,
      timestamp: outpass.createdAt,
      status: 'APPROVED',
      remarks: `Reason: ${outpass.reason} • Destination: ${outpass.destination}`,
      actor: outpass.studentName,
      icon: FileText,
    },
    {
      id: 'HOD_REVIEW',
      title: 'Head of Department (HOD) Review',
      subtitle: `Department of ${outpass.department}`,
      timestamp: outpass.hodApproval?.approvedAt,
      status: outpass.hodApproval?.status || (outpass.status === 'PENDING_HOD' ? 'PENDING' : 'NOT_REQUIRED'),
      remarks: outpass.hodApproval?.remarks || (outpass.status === 'PENDING_HOD' ? 'Awaiting HOD department endorsement...' : 'N/A'),
      actor: outpass.hodApproval?.approvedBy || 'Head of Department (HOD)',
      signature: outpass.hodApproval?.signature,
      icon: Building2,
    },
    {
      id: 'PRINCIPAL_REVIEW',
      title: 'Executive Principal Sanction',
      subtitle: 'Gobi Arts & Science College Central Executive Office',
      timestamp: outpass.principalApproval?.approvedAt,
      status: outpass.principalApproval?.status || (outpass.status === 'PENDING_PRINCIPAL' ? 'PENDING' : 'NOT_REQUIRED'),
      remarks: outpass.principalApproval?.remarks || (outpass.status === 'PENDING_PRINCIPAL' ? 'Awaiting Principal executive sanction...' : 'N/A'),
      actor: outpass.principalApproval?.approvedBy || 'Dr. V. Thiagarasu (Principal)',
      signature: outpass.principalApproval?.signature,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
          <Clock className="w-4 h-4 text-gobi-maroon" />
          <span>Immutable Approval History & Workflow Timeline</span>
        </h3>
        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
          ID: {outpass.outpassId}
        </span>
      </div>

      <div className="relative pl-6 border-l-2 border-slate-200 space-y-6 my-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = step.status === 'APPROVED';
          const isPending = step.status === 'PENDING';
          const isStepRejected = step.status === 'REJECTED';

          return (
            <div key={step.id} className="relative group">
              
              {/* Dot Icon */}
              <div
                className={`absolute -left-[31px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs shadow ${
                  isDone
                    ? 'bg-emerald-600 ring-4 ring-emerald-100'
                    : isStepRejected
                    ? 'bg-rose-600 ring-4 ring-rose-100'
                    : isPending
                    ? 'bg-amber-500 ring-4 ring-amber-100 animate-pulse'
                    : 'bg-slate-300 ring-4 ring-slate-100'
                }`}
              >
                {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                {isStepRejected && <XCircle className="w-3.5 h-3.5" />}
                {isPending && <Clock className="w-3.5 h-3.5" />}
                {!isDone && !isStepRejected && !isPending && <Icon className="w-3.5 h-3.5 text-slate-500" />}
              </div>

              {/* Step Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{step.title}</span>
                    {isDone && <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.2 rounded-full uppercase">Approved</span>}
                    {isPending && <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.2 rounded-full uppercase">Pending</span>}
                    {isStepRejected && <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.2 rounded-full uppercase">Rejected</span>}
                  </h4>
                  {step.timestamp && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatDate(step.timestamp)} at {formatTime(step.timestamp)}
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 font-medium">{step.subtitle}</p>

                {step.remarks && (
                  <div className="mt-2 text-xs text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">
                    <strong>Remarks:</strong> {step.remarks}
                  </div>
                )}

                {/* Digital Signature Stamp */}
                {step.signature && (
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-gobi-gold/50 rounded-xl text-[10px] font-mono font-bold text-gobi-maroon shadow-sm">
                    <Award className="w-3.5 h-3.5 text-gobi-gold shrink-0" />
                    <span>Digital Signature: {step.signature}</span>
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default ApprovalTimeline;
