import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Users, CheckSquare, Calendar, Handshake, Plus, PhoneCall } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR, formatDate } from '../../utils/formatters';
import { QuickAddModal } from '../../components/modals/QuickAddModal';

export const AgentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quickModal, setQuickModal] = useState({ open: false, type: 'lead' });
  const navigate = useNavigate();

  const fetchAgentData = async () => {
    try {
      const res = await api.get('/dashboard/agent');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, todayTasks, hotLeads, upcomingVisits, activeDeals } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header with Agent Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Sales Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Your assigned prospects, daily schedule, and closing targets</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setQuickModal({ open: true, type: 'lead' })}
            className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Lead
          </button>
          <button
            onClick={() => setQuickModal({ open: true, type: 'siteVisit' })}
            className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Visit
          </button>
          <button
            onClick={() => setQuickModal({ open: true, type: 'followUp' })}
            className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Follow-up
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Assigned Leads" value={kpis?.myLeads || 0} subtitle={`${kpis?.qualifiedLeads || 0} Qualified`} icon={Users} color="blue" to="/leads" />
        <StatCard title="Today's Follow-ups" value={kpis?.todayFollowUps || 0} subtitle="Pending actions" icon={PhoneCall} color="amber" to="/activities/follow-ups" />
        <StatCard title="My Active Deals" value={kpis?.activeDeals || 0} subtitle={`${kpis?.closedDeals || 0} Won`} icon={Handshake} color="indigo" to="/deals" />
        <StatCard title="My Closed Revenue" value={formatINR(kpis?.myRevenue || 0)} subtitle={`${kpis?.myConversionRate || 0}% personal conversion`} icon={Compass} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hot Leads */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Hot Leads & High Priority</h3>
            <button onClick={() => navigate('/leads')} className="text-xs text-primary-600 hover:underline font-bold">
              View All
            </button>
          </div>
          <div className="space-y-2.5">
            {(hotLeads || []).map((lead) => (
              <div
                key={lead._id}
                onClick={() => navigate(`/leads/${lead._id}`)}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
              >
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{lead.name}</h5>
                  <span className="text-[11px] text-slate-500">{lead.phone} • {formatINR(lead.budget)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={lead.priority}>{lead.priority}</Badge>
                  <Badge status={lead.status}>{lead.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pending Action Tasks</h3>
            <button onClick={() => navigate('/activities/tasks')} className="text-xs text-primary-600 hover:underline font-bold">
              Task Board
            </button>
          </div>
          <div className="space-y-2.5">
            {(todayTasks || []).map((t) => (
              <div key={t._id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</h5>
                  <span className="text-[10px] text-slate-400">Due: {formatDate(t.dueDate)}</span>
                </div>
                <Badge status={t.priority}>{t.priority}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      <QuickAddModal
        isOpen={quickModal.open}
        initialType={quickModal.type}
        onClose={() => setQuickModal({ open: false, type: 'lead' })}
        onSuccess={fetchAgentData}
      />
    </div>
  );
};