import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  UserCheck,
  Handshake,
  CalendarDays,
  PhoneCall,
  CheckSquare,
  FileText,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  Sun,
  Moon,
  LogOut,
  Search,
  Plus,
  Compass,
  Briefcase,
  TrendingUp,
  Activity,
  Layers,
  ChevronDown,
  Menu,
  X,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { GlobalSearchModal } from '../components/common/GlobalSearchModal';
import { QuickAddModal } from '../components/modals/QuickAddModal';
import { Logo, LogoIcon } from '../components/common/Logo';

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount, notifications, fetchNotifications, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Keyboard shortcut Ctrl+K / Cmd+K for global search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const role = user?.role || 'AGENT';

  // Navigation Items filtered by Role
  const navSections = [
    {
      title: 'Dashboards',
      items: [
        { name: 'Admin Overview', path: '/dashboards/admin', icon: LayoutDashboard, roles: ['ADMIN'] },
        { name: 'Team Performance', path: '/dashboards/manager', icon: Briefcase, roles: ['ADMIN', 'MANAGER'] },
        { name: 'My Dashboard', path: '/dashboards/agent', icon: Compass, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Sales Pipeline', path: '/dashboards/sales', icon: TrendingUp, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Property Inventory', path: '/dashboards/property', icon: Building2, roles: ['ADMIN', 'PROPERTY_MANAGER', 'MANAGER'] },
        { name: 'Finance Analytics', path: '/dashboards/finance', icon: CreditCard, roles: ['ADMIN', 'FINANCE'] },
        { name: 'Marketing & Leads', path: '/dashboards/marketing', icon: BarChart3, roles: ['ADMIN', 'MARKETING'] },
        { name: 'Operations Queue', path: '/dashboards/operations', icon: Activity, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
      ],
    },
    {
      title: 'CRM Engine',
      items: [
        { name: 'Leads', path: '/leads', icon: Users, roles: ['ADMIN', 'MANAGER', 'AGENT', 'MARKETING'] },
        { name: 'Customers', path: '/customers', icon: UserCheck, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Properties', path: '/properties', icon: Building2, roles: ['ADMIN', 'MANAGER', 'AGENT', 'PROPERTY_MANAGER', 'FINANCE', 'MARKETING'] },
        { name: 'Deals & Pipeline', path: '/deals', icon: Handshake, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Sales Agents', path: '/agents', icon: Briefcase, roles: ['ADMIN', 'MANAGER'] },
      ],
    },
    {
      title: 'Activities',
      items: [
        { name: 'Site Visits', path: '/activities/site-visits', icon: MapPin, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Follow-ups', path: '/activities/follow-ups', icon: PhoneCall, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Tasks', path: '/activities/tasks', icon: CheckSquare, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Calendar', path: '/calendar', icon: CalendarDays, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
        { name: 'Communications', path: '/communications', icon: Layers, roles: ['ADMIN', 'MANAGER', 'AGENT'] },
      ],
    },
    {
      title: 'Finance & Legal',
      items: [
        { name: 'Payments & Receipts', path: '/finance/payments', icon: CreditCard, roles: ['ADMIN', 'FINANCE', 'MANAGER'] },
        { name: 'Documents', path: '/documents', icon: FileText, roles: ['ADMIN', 'MANAGER', 'AGENT', 'FINANCE', 'PROPERTY_MANAGER'] },
        { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['ADMIN', 'MANAGER', 'FINANCE', 'MARKETING'] },
      ],
    },
    {
      title: 'System',
      items: [
        { name: 'Settings & Profile', path: '/settings', icon: Settings, roles: ['ADMIN', 'MANAGER', 'AGENT', 'PROPERTY_MANAGER', 'FINANCE', 'MARKETING'] },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* SIDEBAR (Desktop) */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 z-30 shrink-0 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <NavLink to="/" className="flex items-center overflow-hidden">
            {sidebarOpen ? (
              <Logo size="md" showText={true} />
            ) : (
              <LogoIcon className="w-8 h-8" />
            )}
          </NavLink>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navSections.map((sec, idx) => {
            const allowedItems = sec.items.filter((item) => item.roles.includes(role));
            if (!allowedItems.length) return null;

            return (
              <div key={idx} className="space-y-1">
                {sidebarOpen && (
                  <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                    {sec.title}
                  </p>
                )}
                {allowedItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 font-bold shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                        }`
                      }
                      title={!sidebarOpen ? item.name : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {sidebarOpen && <span className="truncate">{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* User Card at Sidebar Bottom */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
            />
            {sidebarOpen && (
              <div className="flex-1 truncate">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
            )}
            <button
              onClick={logout}
              title="Logout"
              className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 bg-white dark:bg-slate-900 h-full flex flex-col p-4 shadow-2xl z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <Logo size="sm" showText={true} />
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-6 flex-1">
              {navSections.map((sec, idx) => {
                const allowed = sec.items.filter((item) => item.roles.includes(role));
                if (!allowed.length) return null;
                return (
                  <div key={idx} className="space-y-1">
                    <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {sec.title}
                    </p>
                    {allowed.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold ${
                            isActive
                              ? 'bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400 font-bold'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                          }`
                        }
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                  </div>
                );
              })}
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 rounded-xl"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* HEADER */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick Search Bar */}
            <div
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 hover:border-slate-300 cursor-pointer w-64 md:w-80 transition-all text-xs"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="flex-1 truncate">Search CRM (Properties, Leads, Deals...)</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-mono text-slate-400">
                Ctrl K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Quick Add Button */}
            <button
              onClick={() => setQuickAddOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Add</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 transition-colors"
              title="Toggle Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                    <button
                      onClick={markAllAsRead}
                      className="text-[11px] text-primary-600 hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            setNotifDropdownOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                            n.isRead ? 'opacity-70 hover:bg-slate-50 dark:hover:bg-slate-800/50' : 'bg-primary-50/50 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/50'
                          }`}
                        >
                          <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar / Menu */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-500/20"
                />
                <span className="hidden lg:inline text-xs font-bold text-slate-800 dark:text-slate-200">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    <span className="mt-1 inline-block px-2 py-0.5 bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 text-[10px] font-bold rounded-md uppercase">
                      {user?.role}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Profile & Settings
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN BODY OUTLET */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* GLOBAL MODALS */}
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickAddModal isOpen={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  );
};