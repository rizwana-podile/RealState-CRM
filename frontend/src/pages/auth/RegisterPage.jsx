import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowRight } from 'lucide-react';
import { LogoIcon } from '../../components/common/Logo';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'AGENT',
    location: 'Hyderabad',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register(formData);
      addToast(`Account created! Welcome, ${res.user.name}`, 'success');
      navigate('/dashboards/admin');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-2">
            <LogoIcon className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Join Estate<span className="text-primary-600 dark:text-primary-400">Flow</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Create an enterprise CRM user profile</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
            <input required name="name" onChange={handleChange} className="input-box" placeholder="e.g. Vikramaditya Rao" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
            <input required type="email" name="email" onChange={handleChange} className="input-box" placeholder="user@estateflow.com" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
            <input name="phone" onChange={handleChange} className="input-box" placeholder="+91 98490 12345" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Role</label>
              <select name="role" onChange={handleChange} className="input-box">
                <option value="AGENT">Sales Agent</option>
                <option value="MANAGER">Sales Manager</option>
                <option value="PROPERTY_MANAGER">Property Manager</option>
                <option value="FINANCE">Finance</option>
                <option value="MARKETING">Marketing</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">City Hub</label>
              <input name="location" onChange={handleChange} defaultValue="Hyderabad" className="input-box" placeholder="Hyderabad" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Password *</label>
            <input required type="password" name="password" minLength={6} onChange={handleChange} className="input-box" placeholder="At least 6 characters" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 mt-4"
          >
            {loading ? 'Creating User...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-primary-600 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};