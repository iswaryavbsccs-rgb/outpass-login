const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    identifier: { type: String, required: true, unique: true }, // Roll No (22UCS045) or Staff ID (HOD-CS-01, PRIN-GASC-01)
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'tutor', 'hod', 'principal', 'warden', 'security', 'admin'],
      default: 'student',
    },
    department: { type: String, default: 'B.Sc. Computer Science (B.Sc CS)' },
    degreeProgram: { type: String, default: 'B.Sc Computer Science' },
    yearOfStudy: { type: String, default: '3rd Year' },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
    isHosteller: { type: Boolean, default: true },
    hostelBlock: { type: String, default: 'Bharathiar Hostel (Block A)' },
    roomNumber: { type: String, default: 'A-204' },
    phone: { type: String, default: '+91 98427 12345' },
    parentName: { type: String, default: 'R. Kaliappan' },
    parentPhone: { type: String, default: '+91 94432 98765' },
    tutorId: { type: String, default: 'STF-TUTOR-CS' },
    tutorName: { type: String, default: 'Dr. M. Senthilkumar' },
    hodName: { type: String, default: 'Dr. A. V. Ramasamy' },
    wardenName: { type: String, default: 'Prof. K. Shanmugam' },
    avatar: { type: String, default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80' },
  },
  { timestamps: true }
);

// Encrypt password using bcryptjs before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare user entered password with hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
