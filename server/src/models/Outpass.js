const mongoose = require('mongoose');

const outpassSchema = new mongoose.Schema(
  {
    outpassId: { type: String, required: true, unique: true }, // e.g., GASC-2026-0891
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    rollNumber: { type: String, required: true },
    department: { type: String, required: true },
    classGroup: { type: String, default: '3rd Year B.Sc CS' }, // Class / Year of Study
    isHosteller: { type: Boolean, default: true },
    hostelBlock: { type: String, default: 'Bharathiar Hostel (Block A)' },
    roomNumber: { type: String, default: 'A-204' },
    outpassType: {
      type: String,
      enum: ['Local Outpass', 'Working Day Outpass', 'Emergency Outpass', 'Home Visit', 'Vacation Pass', 'Special Institution Outpass'],
      required: true,
    },
    reason: { type: String, required: true },
    destination: { type: String, required: true },
    departureTime: { type: Date, required: true },
    expectedReturnTime: { type: Date, required: true },
    actualCheckOutTime: { type: Date },
    actualCheckInTime: { type: Date },
    
    // Parent Information
    parentName: { type: String, required: true },
    parentContact: { type: String, required: true },
    parentDetails: { type: String, default: 'Father / Guardian' },
    emergencyContact: { type: String },
    parentVerified: { type: Boolean, default: false },
    parentVerificationNotes: { type: String, default: '' },
    
    // Complete Request Lifecycle Status
    status: {
      type: String,
      enum: [
        'PENDING_HOD',
        'HOD_APPROVED',
        'PENDING_PRINCIPAL',
        'APPROVED',
        'REJECTED',
        'CHECKED_OUT',
        'CHECKED_IN',
        'OVERDUE',
        'CANCELLED'
      ],
      default: 'PENDING_HOD',
    },
    
    tutorApproval: {
      status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'APPROVED' },
      approvedBy: { type: String, default: 'Class Advisor / Tutor' },
      approvedAt: { type: Date, default: Date.now },
      remarks: { type: String, default: 'Verified parent contact & academic schedule.' },
      signature: { type: String, default: 'Dr. M. Senthilkumar (Advisor Signature)' }
    },

    hodApproval: {
      status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'NOT_REQUIRED'], default: 'PENDING' },
      approvedBy: { type: String },
      approvedAt: { type: Date },
      remarks: { type: String, default: '' },
      signature: { type: String, default: '' } // Base64 / SVG / text digital signature
    },
    
    wardenApproval: {
      status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'NOT_REQUIRED'], default: 'NOT_REQUIRED' },
      approvedBy: { type: String },
      approvedAt: { type: Date },
      remarks: { type: String, default: '' },
      signature: { type: String, default: '' }
    },

    principalApproval: {
      status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'NOT_REQUIRED'], default: 'PENDING' },
      approvedBy: { type: String },
      approvedAt: { type: Date },
      remarks: { type: String, default: '' },
      signature: { type: String, default: '' } // Executive Digital Signature
    },
    
    qrCodeData: { type: String },
    rejectionReason: { type: String },
    rejectedAt: { type: Date },
    rejectedBy: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Outpass || mongoose.model('Outpass', outpassSchema);
