import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../services/api';
import { Bell, ShieldCheck, LogOut, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const Navbar = () => {
  const { user, logout, showToast } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getAll();
      setNotifications(res.data || []);
      setUnreadCount((res.data || []).filter((n) => !n.isRead).length);
    } catch (e) {
      // ignore silently
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      showToast('Error marking notification', 'error');
    }
  };

  return (
    <header className="gobi-gradient-header text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Left Brand & Seal */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white p-1 flex items-center justify-center shadow-md ring-2 ring-gobi-gold/50 shrink-0">
              <span className="font-heading font-extrabold text-gobi-maroon text-xl tracking-tighter">GASC</span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight font-heading text-white">
                  Gobi Arts & Science College
                </h1>
                <span className="bg-gobi-gold text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-block">
                  Autonomous
                </span>
              </div>
              <p className="text-xs text-amber-200/90 font-medium">
                Affiliated to Bharathiar University • Estd. 1968 | Outpass System
              </p>
            </div>
          </div>

          {/* Right User Bar & Notifications */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifDrawer(!showNotifDrawer)}
                className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-amber-100 focus:outline-none focus:ring-2 focus:ring-gobi-gold"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-gobi-maroon animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifDrawer && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 text-slate-800 z-50 overflow-hidden divide-y divide-slate-100">
                  <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <Bell className="w-4 h-4 text-gobi-gold" />
                      <span>Notifications & Alerts</span>
                    </div>
                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-amber-300">
                      {unreadCount} Unread
                    </span>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-sm">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => handleMarkRead(n._id)}
                          className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${
                            !n.isRead ? 'bg-amber-50/50' : ''
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {n.type === 'SUCCESS' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : n.type === 'WARNING' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                            ) : (
                              <Info className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-slate-900">{n.title}</h4>
                              <span className="text-[10px] text-slate-400">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-2 bg-slate-50 text-center text-xs text-slate-500">
                    GASC Official Notification Stream
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Card */}
            {user && (
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-gobi-gold"
                />
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    <span>{user.name}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-gobi-gold" />
                  </div>
                  <div className="text-[11px] text-amber-200/80 font-medium">
                    {user.identifier} ({user.role.toUpperCase()})
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="p-1.5 hover:bg-white/20 rounded-lg text-amber-200 transition-colors ml-1"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
