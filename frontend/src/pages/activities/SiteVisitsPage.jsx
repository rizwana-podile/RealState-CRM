import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Plus, Calendar, Clock, CheckCircle, XCircle, Search, Filter } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const SiteVisitsPage = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { addToast } = useNotifications();

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    try {
      let q = '/site-visits';
      if (statusFilter !== 'All') q += `?status=${statusFilter}`;
      const res = await api.get(q);
      if (res.data.success) {
        setVisits(res.data.data);
      }
    } catch (err) {
      addToast('Failed to load site visits', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, addToast]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  const updateStatus = async (visitId, newStatus) => {
    try {
      const res = await api.put(`/site-visits/${visitId}`, { status: newStatus });
      if (res.data.success) {
        addToast(`Site visit marked as ${newStatus}`, 'success');
        fetchVisits();
      }
    } catch (err) {
      addToast('Failed to update visit status', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Site Visits & Tours</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Client property walkthrough appointments and inspection scheduling
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Schedule Visit
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Showing {visits.length} Scheduled Appointments
        </span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-box w-auto text-xs py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Rescheduled">Rescheduled</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader type="cards" count={4} />
      ) : visits.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No site visits scheduled"
          message="Schedule a new property tour for an active buyer prospect."
          actionText="Schedule Visit"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visits.map((v) => (
            <div
              key={v._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {v.property?.propertyName}
                  </h4>
                  <Badge status={v.status}>{v.status}</Badge>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {v.property?.location}
                </p>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 py-2 border-y border-slate-100 dark:border-slate-800">
                  <p>👤 <b>Buyer:</b> {v.customer?.name || v.lead?.name || 'Prospect'}</p>
                  <p>💼 <b>Tour Agent:</b> {v.agent?.name}</p>
                  {v.notes && <p className="text-[11px] text-slate-400 italic">"{v.notes}"</p>}
                </div>
              </div>

              <div className="mt-4 pt-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-primary-600">{formatDate(v.date)}</span>
                  <p className="text-[10px] text-slate-400">{v.time}</p>
                </div>

                <div className="flex items-center gap-1">
                  {v.status !== 'Completed' && (
                    <button
                      onClick={() => updateStatus(v._id, 'Completed')}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 rounded-lg text-[11px] font-bold"
                    >
                      Complete ✓
                    </button>
                  )}
                  {v.status === 'Scheduled' && (
                    <button
                      onClick={() => updateStatus(v._id, 'Cancelled')}
                      className="px-2.5 py-1 text-slate-400 hover:text-rose-600 rounded-lg text-[11px]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="siteVisit"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchVisits}
      />
    </div>
  );
};