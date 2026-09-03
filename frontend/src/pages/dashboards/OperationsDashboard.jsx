import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, CheckSquare, Calendar, FileText, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatDate } from '../../utils/formatters';

export const OperationsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOpsData = async () => {
      try {
        const res = await api.get('/dashboard/operations');
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOpsData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, todayVisits, todayFollowUps, pendingTasksList } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Operations & Daily Queue</h1>
        <p className="text-xs text-slate-500 mt-1">Operational schedules, visit checklists, and legal document verification</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Scheduled Visits" value={kpis?.scheduledVisits || 0} subtitle="Tours planned" icon={Calendar} color="blue" to="/activities/site-visits" />
        <StatCard title="Pending Follow-ups" value={kpis?.pendingFollowUps || 0} subtitle="Calls & WhatsApp due" icon={Activity} color="amber" to="/activities/follow-ups" />
        <StatCard title="Pending Tasks" value={kpis?.pendingTasks || 0} subtitle={`${kpis?.overdueTasks || 0} Overdue`} icon={CheckSquare} color="indigo" to="/activities/tasks" />
        <StatCard title="Pending Documents" value={kpis?.pendingDocuments || 0} subtitle="Awaiting KYC / verification" icon={FileText} color="rose" to="/documents" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Scheduled Visits */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Scheduled Property Visits</h3>
            <button onClick={() => navigate('/activities/site-visits')} className="text-xs text-primary-600 hover:underline font-bold">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {(todayVisits || []).map((v) => (
              <div key={v._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{v.property?.propertyName}</h5>
                  <p className="text-[11px] text-slate-500">Client: {v.customer?.name} ({v.customer?.phone})</p>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold text-primary-600">{formatDate(v.date)}</span>
                  <p className="text-[10px] text-slate-400">{v.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Tasks Checklist */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pending Operational Tasks</h3>
            <button onClick={() => navigate('/activities/tasks')} className="text-xs text-primary-600 hover:underline font-bold">
              Tasks Page
            </button>
          </div>
          <div className="space-y-3">
            {(pendingTasksList || []).map((t) => (
              <div key={t._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</h5>
                  <p className="text-[10px] text-slate-400">Assigned to: {t.assignedUser?.name || 'Agent'}</p>
                </div>
                <span className="text-xs font-semibold text-rose-500">Due: {formatDate(t.dueDate)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};