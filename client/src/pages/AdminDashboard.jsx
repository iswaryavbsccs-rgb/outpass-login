import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import { GASC_DEPARTMENT_CATEGORIES, ALL_GASC_DEPARTMENTS } from '../utils/departments';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { LayoutDashboard, Users, FileText, CheckCircle, Clock, XCircle, Building2, Plus, Settings, Search, Shield } from 'lucide-react';

const AdminDashboard = () => {
  const { user, showToast } = useAuth();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('ALL');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    identifier: '',
    email: '',
    role: 'student',
    department: 'B.Sc. Computer Science (B.Sc CS)',
    phone: '',
  });

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
      ]);
      setStats(statsRes.data || {});
      setUsersList(usersRes.data || []);
    } catch (err) {
      showToast('Failed to load system analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name || !newUserForm.identifier || !newUserForm.email) {
      showToast('Please fill all required user details', 'error');
      return;
    }

    try {
      await adminAPI.createUser(newUserForm);
      showToast(`Created user profile for ${newUserForm.name}`, 'success');
      setIsAddUserModalOpen(false);
      setNewUserForm({
        name: '',
        identifier: '',
        email: '',
        role: 'student',
        department: 'B.Sc. Computer Science (B.Sc CS)',
        phone: '',
      });
      loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error');
    }
  };

  const filteredUserList = usersList.filter((u) => {
    if (activeCategoryFilter !== 'ALL' && u.department !== activeCategoryFilter) return false;
    if (userSearchQuery) {
      const q = userSearchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.identifier.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-gobi-gold uppercase tracking-widest block">
            Central Administrative Control
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Institutional Outpass Administration
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gobi Arts & Science College (Autonomous) • {ALL_GASC_DEPARTMENTS.length} Academic Programmes (Aided & Unaided)
          </p>
        </div>

        <button
          onClick={() => setIsAddUserModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-gobi-maroon hover:bg-gobi-lightMaroon text-white font-bold text-xs rounded-2xl shadow transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4 text-gobi-gold" />
          <span>Add New User Account</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading central analytics..." />
      ) : (
        <>
          {/* Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard
              title="Registered Students"
              value={stats?.totalStudents || 0}
              subtitle="Active Directory Users"
              icon={Users}
              color="bg-blue-600 text-white"
            />
            <StatCard
              title="Academic Programmes"
              value={ALL_GASC_DEPARTMENTS.length}
              subtitle="Aided & Unaided UG/PG"
              icon={Building2}
              color="bg-gobi-maroon text-white"
            />
            <StatCard
              title="Sanctioned Outpasses"
              value={stats?.approvedOutpasses || 0}
              subtitle="Approved by Tutor/Warden"
              icon={CheckCircle}
              color="bg-emerald-600 text-white"
            />
            <StatCard
              title="Rejected Outpasses"
              value={stats?.rejectedOutpasses || 0}
              subtitle="Sanction Denied"
              icon={XCircle}
              color="bg-rose-600 text-white"
            />
          </div>

          {/* Program Distribution Section */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gobi-maroon" />
                Programmes & Departmental Requisition Matrix
              </span>
              <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                4 Academic Streams
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {GASC_DEPARTMENT_CATEGORIES.map((cat) => (
                <div key={cat.category} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                    <h4 className="text-xs font-extrabold text-gobi-maroon uppercase tracking-wider">
                      {cat.category} ({cat.departments.length})
                    </h4>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {cat.departments.map((deptName) => {
                      const match = (stats?.departmentBreakdown || []).find((d) => d.name === deptName);
                      const count = match ? match.activeOutpasses : 0;
                      return (
                        <div key={deptName} className="flex justify-between items-center text-xs p-1.5 rounded hover:bg-white transition-colors">
                          <span className="font-semibold text-slate-800 truncate max-w-[240px]">{deptName}</span>
                          <span className="font-mono font-bold text-xs bg-slate-200 px-2 py-0.5 rounded text-slate-800">
                            {count} Outpasses
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Directory Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Users className="w-5 h-5 text-gobi-maroon" />
                <span>System Accounts Directory ({filteredUserList.length})</span>
              </h3>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, roll, dept..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gobi-maroon w-full sm:w-48"
                  />
                </div>

                <select
                  value={activeCategoryFilter}
                  onChange={(e) => setActiveCategoryFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="ALL">All Departments</option>
                  {ALL_GASC_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-5">Identifier / Roll No</th>
                    <th className="py-3.5 px-5">Role</th>
                    <th className="py-3.5 px-5">Department</th>
                    <th className="py-3.5 px-5">Email & Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredUserList.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 flex items-center gap-3">
                        <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                        <span className="font-bold text-slate-900">{u.name}</span>
                      </td>
                      <td className="py-3.5 px-5 font-mono font-bold text-gobi-maroon">{u.identifier}</td>
                      <td className="py-3.5 px-5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold bg-slate-100 text-slate-800">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">{u.department}</td>
                      <td className="py-3.5 px-5 text-slate-500">
                        {u.email} <br />
                        <span className="font-mono text-[11px] text-slate-400">{u.phone}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <h3 className="text-base font-bold font-heading">Add New Account</h3>
              <button onClick={() => setIsAddUserModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  placeholder="e.g. M. Rajesh"
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Roll Number / Staff ID</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.identifier}
                    onChange={(e) => setNewUserForm({ ...newUserForm, identifier: e.target.value })}
                    placeholder="e.g. 23UCS102"
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-semibold"
                  >
                    <option value="student">Student</option>
                    <option value="tutor">Tutor / Mentor</option>
                    <option value="warden">Hostel Warden</option>
                    <option value="security">Security Guard</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Academic Department / Programme</label>
                <select
                  value={newUserForm.department}
                  onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-semibold text-slate-900"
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
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="name@gascgobi.ac.in"
                  className="w-full p-2.5 bg-slate-50 border rounded-xl"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddUserModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-gobi-maroon text-white font-bold rounded-xl">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
