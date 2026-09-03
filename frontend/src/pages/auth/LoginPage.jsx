import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowRight, ShieldCheck, Lock, Mail, Sparkles } from 'lucide-react';
import { LogoIcon } from '../../components/common/Logo';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginAsDemo } = useAuth();
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      addToast(`Welcome back, ${res.user.name}!`, 'success');
      // Redirect based on role
      const role = res.user.role;
      if (role === 'ADMIN') navigate('/dashboards/admin');
      else if (role === 'MANAGER') navigate('/dashboards/manager');
      else if (role === 'AGENT') navigate('/dashboards/agent');
      else if (role === 'FINANCE') navigate('/dashboards/finance');
      else if (role === 'MARKETING') navigate('/dashboards/marketing');
      else if (role === 'PROPERTY_MANAGER') navigate('/dashboards/property');
      else navigate('/dashboards/admin');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (role) => {
    setLoading(true);
    try {
      const res = await loginAsDemo(role);
      addToast(`Logged in as ${role} (${res.user.name})`, 'success');
      if (role === 'ADMIN') navigate('/dashboards/admin');
      else if (role === 'MANAGER') navigate('/dashboards/manager');
      else if (role === 'AGENT') navigate('/dashboards/agent');
      else if (role === 'FINANCE') navigate('/dashboards/finance');
      else if (role === 'MARKETING') navigate('/dashboards/marketing');
      else navigate('/dashboards/admin');
    } catch (err) {
      addToast('Demo login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900/90 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800/80 p-8 backdrop-blur-xl">
        {/* Logo & Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-2.5">
            <LogoIcon className="w-14 h-14" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Estate<span className="text-primary-600 dark:text-primary-400">Flow</span> CRM
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real Estate Sales, Property & Customer Platform
          </p>
        </div>

        {/* 1-Click Demo Accounts Pill Bar */}
        <div className="mb-6 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary-600 dark:text-primary-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Demo Evaluator Login</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleDemo('ADMIN')}
              className="px-2 py-1.5 bg-white dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-600 transition-colors truncate"
            >
              👑 Admin
            </button>
            <button
              type="button"
              onClick={() => handleDemo('MANAGER')}
              className="px-2 py-1.5 bg-white dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-600 transition-colors truncate"
            >
              💼 Manager
            </button>
            <button
              type="button"
              onClick={() => handleDemo('AGENT')}
              className="px-2 py-1.5 bg-white dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-600 transition-colors truncate"
            >
              🎯 Sales Agent
            </button>
            <button
              type="button"
              onClick={() => handleDemo('FINANCE')}
              className="px-2 py-1.5 bg-white dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-600 transition-colors truncate"
            >
              💳 Finance
            </button>
            <button
              type="button"
              onClick={() => handleDemo('MARKETING')}
              className="px-2 py-1.5 bg-white dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-950 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-600 transition-colors truncate"
            >
              📢 Marketing
            </button>
          </div>
        </div>

        {/* Regular Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@estateflow.com"
                className="input-box pl-10"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-medium text-primary-600 hover:underline"
              >
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-box pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl shadow-md shadow-primary-500/20 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-primary-600 hover:underline">
              Create User
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};