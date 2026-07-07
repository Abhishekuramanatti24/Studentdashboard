import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  FiLogOut,
  FiGrid,
  FiBookOpen,
  FiClipboard,
  FiAward,
  FiUser,
  FiMenu,
  FiX,
  FiBell,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SearchBar from '../components/SearchBar';

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-3 text-sm font-semibold px-4 py-3 rounded-xl transition ${
    isActive
      ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
  }`;

const MOCK_NOTIFICATIONS = [
  { id: 1, text: 'Enzyme Kinetics assignment is due tomorrow!', time: '2h ago', read: false },
  { id: 2, text: 'You completed Physiology Chapter 5!', time: '1d ago', read: true },
  { id: 3, text: 'New lecture notes uploaded for Anatomy.', time: '2d ago', read: true },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const notificationsRef = useRef(null);

  // Close menus on navigation
  useEffect(() => {
    setIsSidebarOpen(false);
    setIsNotificationsOpen(false);
  }, [location]);

  // Click outside listener for notifications dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-600/30">
          <FiBookOpen className="text-white" size={18} />
        </div>
        <span className="font-bold text-slate-800 text-lg tracking-tight">
          Student
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        <NavLink to="/dashboard" className={navLinkClass}>
          <FiGrid size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/subjects" className={navLinkClass}>
          <FiBookOpen size={18} />
          <span>Subjects</span>
        </NavLink>
        <NavLink to="/assignments" className={navLinkClass}>
          <FiClipboard size={18} />
          <span>Assignments</span>
        </NavLink>
        <NavLink to="/quiz-scores" className={navLinkClass}>
          <FiAward size={18} />
          <span>Quiz Scores</span>
        </NavLink>
        <NavLink to="/profile" className={navLinkClass}>
          <FiUser size={18} />
          <span>Profile</span>
        </NavLink>
      </nav>

      {/* Logout button in sidebar footer */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl px-4 py-3 transition"
        >
          <FiLogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Globally blurred background image */}
      <div
        className="absolute inset-0 z-0 pointer-events-none bg-cover bg-center bg-no-repeat scale-105"
        style={{
          backgroundImage: "url('/images/dashboard_bg.png')",
          backgroundAttachment: 'fixed',
          filter: 'blur(10px)'
        }}
      ></div>

      {/* Semi-transparent overlay to guarantee high text contrast and readability */}
      <div className="absolute inset-0 bg-slate-50/75 z-0 pointer-events-none"></div>

      {/* Static Sidebar for desktop */}
      <aside className="hidden md:block fixed top-0 bottom-0 left-0 w-64 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Navigation overlay */}
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setIsSidebarOpen(false)}
          />
          {/* Drawer Body */}
          <div className="relative w-64 max-w-xs flex-1 flex flex-col bg-white animate-[slideRight_0.2s_ease-out]">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 md:hidden"
            >
              <FiX size={20} />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main page content area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64 relative z-10">
        {/* Sticky Topbar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Hamburger for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-800 transition"
              aria-label="Open Sidebar"
            >
              <FiMenu size={20} />
            </button>
            {/* Sub-Header Title */}
            <span className="font-bold text-slate-800 text-base md:text-lg tracking-tight hidden sm:inline">
              Student Dashboard
            </span>
          </div>

          {/* Search bar inside header */}
          <div className="flex-1 flex justify-center max-w-sm px-4">
            <SearchBar />
          </div>

          {/* User icons (Notifications + Profile) */}
          <div className="flex items-center gap-3">
            {/* Notifications trigger */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-700 transition relative"
                aria-label="Notifications"
              >
                <FiBell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </button>

              {/* Notifications Dropdown menu */}
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2.5 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-40 py-2.5">
                  <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800 text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto scrollbar-thin mt-1.5">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`px-4 py-3 hover:bg-slate-50 transition border-b border-slate-50 last:border-0 ${
                          !notif.read ? 'bg-brand-50/20' : ''
                        }`}
                      >
                        <p className="text-xs font-medium text-slate-700 leading-snug">
                          {notif.text}
                        </p>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          {notif.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar trigger */}
            <NavLink
              to="/profile"
              className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden hover:opacity-85 transition block"
            >
              <img
                src={user?.profileImage || '/images/avatar.png'}
                alt="Profile Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/avatar.png';
                }}
              />
            </NavLink>
          </div>
        </header>

        {/* Dynamic nested routing pages render here */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
