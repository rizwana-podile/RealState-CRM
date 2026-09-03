import React, { useState, useEffect, useCallback } from 'react';
import { PhoneCall, Plus, Search, Calendar, CheckCircle2, Clock } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const FollowUpsPage = () => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { addToast } = useNotifications();

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      let q = '/follow-ups';
      const params = [];
      if (typeFilter !== 'All') params.push(`type=${typeFilter}`);
      if (statusFilter !== 'All') params.push(`status=${statusFilter}`);
      if (params.length) q += `?${params.join('&')}`;

      const res = await api.get(q);
      if (res.data.success) setFollowUps(res.data.data);
    } catch (err) {
      addToast('Failed to load follow-ups', 'error');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, addToast]);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  const handleComplete = async (id) => {
    try {
      const res = await api.put(`/follow-ups/${id}`, { status: 'Completed', outcome: 'Follow-up successfully completed.' });
      if (res.data.success) {
        addToast('Follow-up marked as Completed', 'success');
        fetchFollowUps();
      }
    } catch (err) {
      addToast('Failed to update follow-up', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Follow-ups & Outreach</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Log, track, and execute prospect phone calls, WhatsApp messages, emails, and meetings
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Follow-up
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {followUps.length} Scheduled Touchpoints
        </span>

        <div className="flex gap-2">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">All Channels</option>
            <option value="Call">Call</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Email">Email</option>
            <option value="Meeting">Meeting</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : followUps.length === 0 ? (
        <EmptyState
          icon={PhoneCall}
          title="No follow-ups found"
          message="Schedule a prospective phone call or messaging reminder."
          actionText="Add Follow-up"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {followUps.map((f) => (
            <div
              key={f._id}
              className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 font-bold text-xs shrink-0">
                  {f.type}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {f.lead?.name || f.customer?.name || 'Prospect'}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Phone: {f.lead?.phone || f.customer?.phone} • Assigned Agent: {f.agent?.name}
                  </p>
                  {f.notes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 italic">"{f.notes}"</p>}
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="text-right text-xs">
                  <span className="font-bold text-primary-600">{formatDate(f.date)}</span>
                  <p className="text-[10px] text-slate-400">{f.time}</p>
                </div>
                <Badge status={f.status}>{f.status}</Badge>
                {f.status === 'Pending' && (
                  <button
                    onClick={() => handleComplete(f._id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Done ✓
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="followUp"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchFollowUps}
      />
    </div>
  );
};