import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import api from '../../services/api';
import { LogoIcon } from '../../components/common/Logo';

export const ResetPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, newPassword });
      addToast('Password reset successfully! Please sign in.', 'success');
      navigate('/login');
    } catch (e) {
      addToast(e.response?.data?.message || 'Password reset failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 rounded-3xl p-8 border border-slate-800">
        <div className="text-center mb-6">
          <LogoIcon className="w-12 h-12 mx-auto mb-2" />
          <h2 className="text-xl font-bold text-white">Set New Password</h2>
        </div>
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-box" placeholder="admin@estateflow.com" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">New Password</label>
            <input required type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-box" placeholder="At least 6 characters" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-primary-600 text-white font-bold text-xs rounded-xl">
            {loading ? 'Updating...' : 'Update Password & Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};