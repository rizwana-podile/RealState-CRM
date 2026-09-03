import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import api from '../../services/api';
import { ArrowLeft, Mail } from 'lucide-react';
import { LogoIcon } from '../../components/common/Logo';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addToast } = useNotifications();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      addToast('Reset instructions sent', 'success');
    } catch (e) {
      addToast('User with this email not found', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-800">
        <div className="text-center mb-6">
          <LogoIcon className="w-12 h-12 mx-auto mb-2" />
          <h2 className="text-xl font-bold text-white">
            Reset Estate<span className="text-primary-500">Flow</span> Password
          </h2>
          <p className="text-xs text-slate-400 mt-1">Enter your registered email to reset credentials</p>
        </div>

        {submitted ? (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800 rounded-xl text-center text-xs text-emerald-300 space-y-3">
            <p>Password reset link generated for <b>{email}</b>.</p>
            <Link to="/reset-password" className="inline-block px-4 py-2 bg-emerald-600 text-white font-bold rounded-lg">
              Proceed to Reset Password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-box" placeholder="admin@estateflow.com" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-primary-400 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};