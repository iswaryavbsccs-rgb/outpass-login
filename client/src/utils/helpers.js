export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return `${formatDate(dateStr)} at ${formatTime(dateStr)}`;
};

export const getStatusConfig = (status) => {
  switch (status) {
    case 'PENDING_HOD':
      return {
        label: 'Pending HOD',
        bg: 'bg-amber-50 text-amber-800 border-amber-200',
        dot: 'bg-amber-500',
        step: 1,
      };
    case 'PENDING_PRINCIPAL':
    case 'HOD_APPROVED':
      return {
        label: 'HOD Approved → Pending Principal',
        bg: 'bg-blue-50 text-blue-800 border-blue-200',
        dot: 'bg-blue-500',
        step: 2,
      };
    case 'APPROVED':
      return {
        label: 'Principal Approved / FINAL APPROVED',
        bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-500',
        step: 3,
      };
    case 'CHECKED_OUT':
      return {
        label: 'Checked-Out (Outside Campus)',
        bg: 'bg-purple-50 text-purple-800 border-purple-200',
        dot: 'bg-purple-500',
        step: 4,
      };
    case 'CHECKED_IN':
      return {
        label: 'Checked-In (Returned Safely)',
        bg: 'bg-slate-100 text-slate-800 border-slate-300',
        dot: 'bg-slate-500',
        step: 5,
      };
    case 'REJECTED':
      return {
        label: 'Rejected',
        bg: 'bg-rose-50 text-rose-800 border-rose-200',
        dot: 'bg-rose-500',
        step: 0,
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled by Student',
        bg: 'bg-gray-100 text-gray-700 border-gray-300',
        dot: 'bg-gray-400',
        step: 0,
      };
    default:
      return {
        label: status || 'Unknown',
        bg: 'bg-slate-50 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
        step: 0,
      };
  }
};
