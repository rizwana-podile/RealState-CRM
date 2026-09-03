import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft, LayoutDashboard } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="text-center max-w-md space-y-4">
        <div className="inline-flex w-16 h-16 rounded-3xl bg-primary-100 dark:bg-primary-950 text-primary-600 items-center justify-center font-extrabold text-2xl mb-2">
          404
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Page Not Found</h2>
        <p className="text-xs text-slate-500">
          The real estate CRM resource or route you are looking for does not exist or has been relocated.
        </p>
        <div className="flex justify-center gap-3 pt-4">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Go Back
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Go Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};