import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building,
  UserCheck,
  Clock,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate, formatDateTime } from '../../utils/formatters';

export const LeadDetailPage = () => {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [quickModal, setQuickModal] = useState({ open: false, type: 'followUp' });

  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const fetchLeadDetails = async () => {
    try {
      const res = await api.get(`/leads/${id}`);
      if (res.data.success) {
        setLead(res.data.data);
      }
    } catch (err) {
      addToast('Error loading lead profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.put(`/leads/${id}`, { status: newStatus });
      if (res.data.success) {
        setLead(res.data.data);
        addToast(`Lead status updated to ${newStatus}`, 'success');
      }
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSubmittingNote(true);
    try {
      const res = await api.post(`/leads/${id}/notes`, { content: noteText });
      if (res.data.success) {
        setNoteText('');
        fetchLeadDetails();
        addToast('Note appended to lead log', 'success');
      }
    } catch (err) {
      addToast('Failed to save note', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleConvert = async () => {
    try {
      const res = await api.post(`/leads/${id}/convert`, {});
      if (res.data.success) {
        addToast('Lead successfully converted to Customer profile!', 'success');
        navigate(`/customers/${res.data.customer._id}`);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Conversion failed', 'error');
    }
  };

  if (loading) return <SkeletonLoader type="cards" count={3} />;
  if (!lead) return <p className="text-center py-10 text-slate-500">Lead not found.</p>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/leads')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{lead.name}</h1>
              <Badge status={lead.status}>{lead.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Created on {formatDate(lead.createdAt)} via {lead.source}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={lead.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="input-box w-auto py-1.5 text-xs font-bold"
          >
            <option value="New">Status: New</option>
            <option value="Contacted">Status: Contacted</option>
            <option value="Qualified">Status: Qualified</option>
            <option value="Site Visit">Status: Site Visit</option>
            <option value="Negotiation">Status: Negotiation</option>
            <option value="Converted">Status: Converted</option>
            <option value="Lost">Status: Lost</option>
          </select>

          {lead.status !== 'Converted' && (
            <button
              onClick={handleConvert}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" /> Convert to Customer
            </button>
          )}

          <button
            onClick={() => setQuickModal({ open: true, type: 'followUp' })}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold"
          >
            + Follow-up
          </button>
          <button
            onClick={() => setQuickModal({ open: true, type: 'siteVisit' })}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold"
          >
            + Visit
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Contact & Lead Details */}
        <div className="space-y-6">
          {/* Profile Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact & Profile</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                <Phone className="w-4 h-4 text-primary-500 shrink-0" />
                <span className="font-semibold">{lead.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                <Mail className="w-4 h-4 text-primary-500 shrink-0" />
                <span className="truncate">{lead.email || 'No email provided'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                <span>{lead.location || 'Location unassigned'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Agent:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {lead.assignedAgent?.name || 'Unassigned'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Budget:</span>
                <span className="font-extrabold text-emerald-600">{formatINR(lead.budget)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Property Type:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{lead.propertyType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Priority:</span>
                <Badge status={lead.priority}>{lead.priority}</Badge>
              </div>
            </div>
          </div>

          {/* Requirement Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Requirement Details</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              {lead.requirement || 'No specific requirement text specified.'}
            </p>
          </div>
        </div>

        {/* Center/Right: Activity Timeline & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Notes Log */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interaction Notes</h3>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Log a client conversation, discussion points, or next action..."
                rows={2}
                className="input-box"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingNote || !noteText.trim()}
                  className="px-4 py-1.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" /> Save Note
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              {(lead.notes || []).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-3">No interaction notes recorded yet.</p>
              ) : (
                lead.notes.map((n, i) => (
                  <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs space-y-1">
                    <p className="text-slate-800 dark:text-slate-200">{n.content}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Logged by: {n.authorName || 'Agent'}</span>
                      <span>{formatDateTime(n.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Lifecycle Audit Trail</h3>
            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {(lead.timeline || []).map((t, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-white dark:ring-slate-900" />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.action}</h5>
                    <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                    <span className="text-[10px] text-slate-400">
                      {formatDateTime(t.date)} • by {t.by || 'System'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <QuickAddModal
        isOpen={quickModal.open}
        initialType={quickModal.type}
        onClose={() => setQuickModal({ open: false, type: 'followUp' })}
        onSuccess={fetchLeadDetails}
      />
    </div>
  );
};