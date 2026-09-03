import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Search, Plus, Trash2, Phone, Mail, MapPin, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      let q = `/customers?page=${page}&limit=12`;
      if (search) q += `&search=${encodeURIComponent(search)}`;
      if (statusFilter !== 'All') q += `&status=${encodeURIComponent(statusFilter)}`;

      const res = await api.get(q);
      if (res.data.success) {
        setCustomers(res.data.data);
        setTotalPages(res.data.totalPages || 1);
        setTotalCount(res.data.total || 0);
      }
    } catch (err) {
      addToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, addToast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/customers/${deleteTarget._id}`);
      addToast('Customer removed', 'success');
      fetchCustomers();
    } catch (err) {
      addToast('Failed to delete customer', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Customer Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active clients, property buyers, and converted leads ({totalCount} profiles)
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search customers by name, phone, occupation, address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-box pl-10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-box w-auto text-xs py-2"
        >
          <option value="All">All Client Statuses</option>
          <option value="Active">Active</option>
          <option value="Negotiating">Negotiating</option>
          <option value="Purchased">Purchased</option>
          <option value="Lead Converted">Lead Converted</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No customers found"
          message="Create a new customer profile or adjust your search filter."
          actionText="Add Customer"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <div
              key={c._id}
              onClick={() => navigate(`/customers/${c._id}`)}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-primary-400 dark:hover:border-primary-600 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-sm">
                      {c.name?.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{c.name}</h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Briefcase className="w-3 h-3" /> {c.occupation || 'Professional'}
                      </p>
                    </div>
                  </div>
                  <Badge status={c.status}>{c.status}</Badge>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 py-2 border-y border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{c.email || 'No email'}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{c.address || 'Address unassigned'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Budget</span>
                  <p className="font-extrabold text-emerald-600">{formatINR(c.budget)}</p>
                </div>
                <span className="text-[11px] font-bold text-primary-600 hover:underline">
                  Full Profile →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="customer"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchCustomers}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Customer Profile"
        message={`Are you sure you want to remove customer "${deleteTarget?.name}"?`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};