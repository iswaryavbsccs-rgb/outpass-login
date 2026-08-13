const mongoose = require('mongoose');

const gateLogSchema = new mongoose.Schema(
  {
    outpassId: { type: String, required: true },
    studentRollNumber: { type: String, required: true },
    studentName: { type: String, required: true },
    action: { type: String, enum: ['CHECK_OUT', 'CHECK_IN'], required: true },
    timestamp: { type: Date, default: Date.now },
    securityOfficer: { type: String, default: 'Gate 1 Guard (S. Palanisamy)' },
    gateLocation: { type: String, default: 'Main North Gate' },
    statusFlag: { type: String, enum: ['NORMAL', 'LATE_RETURN', 'EXPIRED_PASS', 'FLAGGED'], default: 'NORMAL' },
    remarks: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.GateLog || mongoose.model('GateLog', gateLogSchema);
