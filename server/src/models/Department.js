const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // CS, MAT, COM, ENG, PHY
    name: { type: String, required: true },
    hodName: { type: String, required: true },
    totalStudents: { type: Number, default: 0 },
    activeOutpasses: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Department || mongoose.model('Department', departmentSchema);
