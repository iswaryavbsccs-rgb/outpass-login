import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GASC_DEPARTMENT_CATEGORIES } from '../utils/departments';
import { User, ShieldCheck, Mail, Phone, Building2, GraduationCap, MapPin, Award, Edit3, Check } from 'lucide-react';

const ProfilePage = () => {
  const { user, setUser, showToast } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(user?.department || 'B.Sc. Computer Science (B.Sc CS)');

  if (!user) return null;

  const handleSaveDepartment = () => {
    setUser((prev) => ({ ...prev, department: selectedDepartment }));
    setIsEditing(false);
    showToast(`Updated profile department to ${selectedDepartment}`, 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        
        {/* Banner */}
        <div className="gobi-gradient-header h-36 p-6 flex items-end justify-between text-white relative">
          <div className="absolute right-6 top-6 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] uppercase font-bold text-gobi-gold border border-white/20">
            Official GASC Account
          </div>
        </div>

        {/* Profile Details Header */}
        <div className="px-8 pb-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-5 -mt-16 mb-6 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-28 h-28 rounded-3xl object-cover ring-4 ring-white shadow-2xl border-2 border-gobi-gold"
              />
              <div className="space-y-1">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-2xl font-extrabold text-slate-900 font-heading">{user.name}</h2>
                  <ShieldCheck className="w-5 h-5 text-gobi-maroon" />
                </div>
                <p className="text-xs font-mono font-bold text-gobi-maroon">
                  ID / Roll No: {user.identifier}
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  {user.degreeProgram || 'Undergraduate / Postgraduate'} • Department of <strong className="text-slate-900">{user.department}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5 text-gobi-gold" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Department'}</span>
            </button>
          </div>

          {/* Department Selection Editor */}
          {isEditing && (
            <div className="p-4 mb-6 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
              <label className="block text-xs font-extrabold text-gobi-maroon uppercase tracking-wider">
                Select Department from GASC Programmes
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="flex-1 p-2.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-gobi-maroon"
                >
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

                <button
                  onClick={handleSaveDepartment}
                  className="px-4 py-2 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-xl shadow flex items-center gap-1"
                >
                  <Check className="w-4 h-4 text-gobi-gold" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-gobi-maroon" />
                <span>Academic & Campus Details</span>
              </h3>

              <div className="space-y-2 text-slate-700">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Institution:</span>
                  <span className="font-bold text-slate-900">Gobi Arts & Science College</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Affiliation:</span>
                  <span className="font-semibold">Bharathiar University (Estd. 1968)</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Hostel Residence:</span>
                  <span className="font-bold text-purple-700">
                    {user.isHosteller ? `${user.hostelBlock} (${user.roomNumber})` : 'Day Scholar'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Class Tutor:</span>
                  <span className="font-bold text-slate-900">{user.tutorName || 'Dr. M. Senthilkumar'}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-2">
                <Phone className="w-4 h-4 text-gobi-maroon" />
                <span>Contact Information</span>
              </h3>

              <div className="space-y-2 text-slate-700">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Official Email:</span>
                  <span className="font-mono text-slate-900">{user.email}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Mobile Phone:</span>
                  <span className="font-mono text-slate-900">{user.phone}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-slate-400">Parent / Guardian:</span>
                  <span className="font-bold text-slate-900">{user.parentName || 'R. Kaliappan'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Parent Phone:</span>
                  <span className="font-mono font-bold text-emerald-700">{user.parentPhone || '+91 94432 98765'}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProfilePage;
