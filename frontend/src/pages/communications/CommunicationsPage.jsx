import React, { useState, useEffect } from 'react';
import { Layers, Phone, Mail, MessageSquare, Users, Plus, Send } from 'lucide-react';
import api from '../../services/api';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const CommunicationsPage = () => {
  const [comms, setComms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [newComm, setNewComm] = useState({ customer: '', type: 'Call', subject: '', notes: '', outcome: 'Interested' });

  const { addToast } = useNotifications();

  const fetchComms = async () => {
    setLoading(true);
    try {
      let q = '/communications';
      if (typeFilter !== 'All') q += `?type=${typeFilter}`;
      const [cRes, custRes] = await Promise.all([
        api.get(q),
        api.get('/customers?limit=50'),
      ]);
      if (cRes.data.success) setComms(cRes.data.data);
      if (custRes.data.success) setCustomers(custRes.data.data);
    } catch (err) {
      addToast('Failed to load communications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComms();
  }, [typeFilter]);

  const handleLogComm = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/communications', newComm);
      if (res.data.success) {
        addToast('Communication logged successfully', 'success');
        setModalOpen(false);
        fetchComms();
      }
    } catch (err) {
      addToast('Failed to log interaction', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Communications & Touchpoints</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Omnichannel outreach log across Phone Calls, WhatsApp chats, Emails, and In-person Meetings
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Log Communication
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Showing {comms.length} Client Interactions
        </span>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-box w-auto text-xs py-2"
        >
          <option value="All">All Channels</option>
          <option value="Call">Phone Calls</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Email">Emails</option>
          <option value="Meeting">Meetings</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : comms.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No communication records"
          message="Log an outreach call, WhatsApp conversation, or meeting summary."
          actionText="Log Communication"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="space-y-3">
            {comms.map((c) => (
              <div key={c._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span className="px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-950 text-primary-600 uppercase text-[10px]">
                      {c.type}
                    </span>
                    <span>{c.subject}</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">{formatDate(c.date)}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                  {c.notes}
                </p>
                <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                  <span>Client: <b>{c.customer?.name || c.lead?.name || 'Prospect'}</b></span>
                  <span>Agent: <b>{c.agent?.name}</b></span>
                  <span className="text-emerald-600 font-bold">Outcome: {c.outcome}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Client Interaction"
        subtitle="Record touchpoint notes and discussion outcome"
      >
        <form onSubmit={handleLogComm} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold mb-1">Customer / Prospect *</label>
            <select
              required
              value={newComm.customer}
              onChange={(e) => setNewComm({ ...newComm, customer: e.target.value })}
              className="input-box"
            >
              <option value="">Select Customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Channel Type</label>
              <select
                value={newComm.type}
                onChange={(e) => setNewComm({ ...newComm, type: e.target.value })}
                className="input-box"
              >
                <option value="Call">Call</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
                <option value="Meeting">Meeting</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Discussion Outcome</label>
              <input
                value={newComm.outcome}
                onChange={(e) => setNewComm({ ...newComm, outcome: e.target.value })}
                className="input-box"
                placeholder="Interested / Meeting Fixed"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold mb-1">Subject *</label>
            <input
              required
              value={newComm.subject}
              onChange={(e) => setNewComm({ ...newComm, subject: e.target.value })}
              className="input-box"
              placeholder="Pricing negotiation & payment schedule"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Detailed Discussion Notes</label>
            <textarea
              rows={3}
              value={newComm.notes}
              onChange={(e) => setNewComm({ ...newComm, notes: e.target.value })}
              className="input-box"
              placeholder="Walked through floor plan options and bank loan eligibility..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl"
            >
              Save Touchpoint
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};