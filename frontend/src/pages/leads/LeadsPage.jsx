import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit,
  ArrowRight,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const LeadsPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { addToast } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      let query = `/leads?page=${page}&limit=12`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (statusFilter !== 'All') query += `&status=${encodeURIComponent(statusFilter)}`;
      if (priorityFilter !== 'All') query += `&priority=${encodeURIComponent(priorityFilter)}`;
      if (sourceFilter !== 'All') query += `&source=${encodeURIComponent(sourceFilter)}`;

      const res = await api.get(query);
      if (res.data.success) {
        setLeads(res.data.data);
        setTotalPages(res.data.totalPages || 1);
        setTotalCount(res.data.total || 0);
      }
    } catch (err) {
      addToast('Failed to fetch leads', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter, sourceFilter, addToast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/leads/${deleteTarget._id}`);
      addToast('Lead deleted successfully', 'success');
      fetchLeads();
    } catch (err) {
      addToast('Failed to delete lead', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleConvert = async (leadId, e) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/leads/${leadId}/convert`, {});
      if (res.data.success) {
        addToast('Lead successfully converted into Customer!', 'success');
        navigate(`/customers/${res.data.customer._id}`);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Conversion failed', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Leads Pipeline</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Total {totalCount} inquiries and buyer opportunities in CRM
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Lead
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search leads by name, phone, city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-box pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input-box w-auto text-xs py-2"
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Site Visit">Site Visit</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="input-box w-auto text-xs py-2"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="input-box w-auto text-xs py-2"
          >
            <option value="All">All Sources</option>
            <option value="Website">Website</option>
            <option value="MagicBricks">MagicBricks</option>
            <option value="99acres">99acres</option>
            <option value="Social Media">Social Media</option>
            <option value="Referral">Referral</option>
            <option value="Direct">Direct</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      {loading ? (
        <SkeletonLoader type="table" />
      ) : leads.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No leads matching criteria"
          message="Try clearing your filters or create a new prospective buyer lead."
          actionText="Add New Lead"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Lead Details</th>
                  <th className="py-3.5 px-4 font-bold">Contact Info</th>
                  <th className="py-3.5 px-4 font-bold">Requirement & Budget</th>
                  <th className="py-3.5 px-4 font-bold">Source & Hub</th>
                  <th className="py-3.5 px-4 font-bold">Assigned Agent</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leads.map((lead) => (
                  <tr
                    key={lead._id}
                    onClick={() => navigate(`/leads/${lead._id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300 font-bold flex items-center justify-center shrink-0">
                          {lead.name?.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white hover:text-primary-600 transition-colors">
                            {lead.name}
                          </h4>
                          <span className="text-[10px] text-slate-400">
                            Added: {formatDate(lead.createdAt)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{lead.phone}</p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{lead.email || '—'}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-extrabold text-slate-900 dark:text-white">{formatINR(lead.budget)}</p>
                      <span className="text-[10px] text-slate-500">{lead.propertyType}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{lead.source}</span>
                      <p className="text-[10px] text-slate-400">{lead.location}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {lead.assignedAgent?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <Badge status={lead.status}>{lead.status}</Badge>
                        {lead.priority && lead.priority !== 'Medium' && (
                          <Badge status={lead.priority} className="text-[9px] py-0">
                            {lead.priority}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {lead.status !== 'Converted' ? (
                          <button
                            onClick={(e) => handleConvert(lead._id, e)}
                            title="Convert to Customer"
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                          >
                            <UserCheck className="w-3 h-3" /> Convert
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-bold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 rounded-md">
                            Converted ✓
                          </span>
                        )}

                        {['ADMIN', 'MANAGER'].includes(user?.role) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(lead);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page <b>{page}</b> of <b>{totalPages}</b>
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Add Modal */}
      <QuickAddModal
        isOpen={addModalOpen}
        initialType="lead"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchLeads}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Lead"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All associated inquiry logs will be removed.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};