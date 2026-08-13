import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { outpassAPI } from '../services/api';
import { GASC_DEPARTMENT_CATEGORIES } from '../utils/departments';
import { FilePlus, MapPin, Calendar, Clock, Phone, AlertCircle, ArrowLeft, Send, Building2, User, Users } from 'lucide-react';

const ApplyOutpass = () => {
  const { user, setActiveTab, showToast } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const now = new Date();
  const defaultDeparture = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16);
  const defaultReturn = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

  const [formData, setFormData] = useState({
    studentName: user?.name || 'K. Vigneshwaran',
    rollNumber: user?.identifier || '22UCS045',
    department: user?.department || 'B.Sc. Computer Science (B.Sc CS)',
    classGroup: user?.yearOfStudy || '3rd Year B.Sc CS',
    outpassType: 'Home Visit',
    reason: '',
    destination: '',
    departureTime: defaultDeparture,
    expectedReturnTime: defaultReturn,
    parentName: user?.parentName || 'R. Kaliappan',
    parentContact: user?.parentPhone || '+91 94432 98765',
    parentDetails: user?.parentDetails || 'Father / Farmer, Erode Road',
    emergencyContact: user?.phone || '+91 98427 12345',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Client-side strict validation
    if (!formData.studentName.trim()) {
      setErrorMsg('Student Name is required.');
      return;
    }
    if (!formData.rollNumber.trim()) {
      setErrorMsg('Roll Number is required.');
      return;
    }
    if (!formData.department) {
      setErrorMsg('Please select your academic department.');
      return;
    }
    if (!formData.reason.trim()) {
      setErrorMsg('Please specify the valid purpose/reason for your outpass request.');
      return;
    }
    if (!formData.destination.trim()) {
      setErrorMsg('Please enter your destination address.');
      return;
    }
    if (!formData.parentName.trim()) {
      setErrorMsg('Parent / Guardian Name is required.');
      return;
    }
    if (!formData.parentContact.trim()) {
      setErrorMsg('Parent Phone Number is required.');
      return;
    }

    const depDate = new Date(formData.departureTime);
    const retDate = new Date(formData.expectedReturnTime);
    const minNow = new Date(Date.now() - 5 * 60 * 1000);

    if (depDate < minNow) {
      setErrorMsg('Departure Time cannot be set in the past.');
      return;
    }

    if (retDate <= depDate) {
      setErrorMsg('Expected Return Time must be strictly after Departure Time.');
      return;
    }

    setLoading(true);
    try {
      const res = await outpassAPI.create(formData);
      showToast(`Outpass request ${res.data.outpassId} submitted! Routed to HOD for approval.`, 'success');
      setActiveTab('dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit outpass request. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <span className="text-xs font-bold text-gobi-maroon uppercase tracking-wider bg-amber-100/70 px-3 py-1 rounded-full">
          GASC Official Outpass Requisition Form
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="gobi-gradient-header p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-gobi-gold border border-white/20">
              <FilePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold font-heading">Student Campus Outpass Application</h2>
              <p className="text-xs text-amber-200">
                Gobi Arts & Science College • Routed to Department HOD & Principal
              </p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Student & Class Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Student Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="studentName"
                  required
                  value={formData.studentName}
                  onChange={handleChange}
                  placeholder="Enter full student name"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Roll Number / Register Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="rollNumber"
                required
                value={formData.rollNumber}
                onChange={handleChange}
                placeholder="e.g. 22UCS045"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono font-bold text-gobi-maroon focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Academic Department / Programme <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <select
                  name="department"
                  required
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                >
                  <option value="">-- Select Academic Department --</option>
                  {GASC_DEPARTMENT_CATEGORIES.map((cat) => (
                    <optgroup key={cat.category} label={cat.category}>
                      {cat.departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Class / Year of Study <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="classGroup"
                required
                value={formData.classGroup}
                onChange={handleChange}
                placeholder="e.g. 3rd Year B.Sc CS"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
              />
            </div>
          </div>

          {/* Outpass Type Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Outpass Type <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                'Local Outpass',
                'Working Day Outpass',
                'Emergency Outpass',
                'Home Visit',
                'Vacation Pass',
                'Special Institution Outpass'
              ].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, outpassType: type })}
                  className={`p-3 rounded-2xl text-xs font-bold border transition-all text-left ${
                    formData.outpassType === type
                      ? 'bg-gobi-maroon text-white border-gobi-maroon shadow-md ring-2 ring-gobi-gold/40'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Reason & Purpose */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Specific Reason / Purpose <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="reason"
              rows={3}
              required
              value={formData.reason}
              onChange={handleChange}
              placeholder="Provide specific details (e.g. Attending sister marriage in Salem / Medical consultation / Symposium)..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
            />
          </div>

          {/* Destination Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Destination Address & Location <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                name="destination"
                required
                value={formData.destination}
                onChange={handleChange}
                placeholder="Full address (e.g. No. 45, Perundurai Road, Erode)"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
              />
            </div>
          </div>

          {/* Schedule Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Departure Date & Time <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="datetime-local"
                  name="departureTime"
                  required
                  value={formData.departureTime}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Expected Return Date & Time <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="datetime-local"
                  name="expectedReturnTime"
                  required
                  value={formData.expectedReturnTime}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                />
              </div>
            </div>
          </div>

          {/* Parent Information Section */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-4">
            <h3 className="text-xs font-extrabold text-gobi-maroon uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-gobi-gold" />
              <span>Parent / Guardian Verification Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Parent / Guardian Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="parentName"
                  required
                  value={formData.parentName}
                  onChange={handleChange}
                  placeholder="e.g. R. Kaliappan"
                  className="w-full p-2.5 bg-white border border-amber-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Parent Mobile Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  name="parentContact"
                  required
                  value={formData.parentContact}
                  onChange={handleChange}
                  placeholder="+91 94432 XXXXX"
                  className="w-full p-2.5 bg-white border border-amber-200 rounded-xl text-xs font-mono font-bold text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Parent Relationship & Details
              </label>
              <input
                type="text"
                name="parentDetails"
                value={formData.parentDetails}
                onChange={handleChange}
                placeholder="e.g. Father / Farmer, Erode Road"
                className="w-full p-2.5 bg-white border border-amber-200 rounded-xl text-xs font-medium text-slate-900"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-sm rounded-2xl shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-gobi-gold" />
              <span>{loading ? 'Submitting Requisition...' : 'Submit to HOD for Approval'}</span>
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default ApplyOutpass;
