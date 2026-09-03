import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Handshake,
  DollarSign,
  User,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Clock,
  Plus,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate, formatDateTime } from '../../utils/formatters';

export const DealDetailPage = () => {
  const { id } = useParams();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState(false);

  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const fetchDeal = async () => {
    try {
      const res = await api.get(`/deals/${id}`);
      if (res.data.success) {
        setDeal(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeal();
  }, [id]);

  const handleStageUpdate = async (stage) => {
    try {
      const res = await api.patch(`/deals/${id}/stage`, { stage });
      if (res.data.success) {
        setDeal(res.data.data);
        addToast(`Deal advanced to ${stage}`, 'success');
      }
    } catch (err) {
      addToast('Failed to update deal stage', 'error');
    }
  };

  if (loading) return <SkeletonLoader type="cards" count={3} />;
  if (!deal) return <p className="text-center py-10 text-slate-500">Deal not found.</p>;

  const stages = [
    'New Opportunity', 'Qualified', 'Property Shortlisted', 'Site Visit',
    'Negotiation', 'Agreement', 'Payment', 'Closed Won', 'Closed Lost'
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/deals')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{deal.title}</h1>
              <Badge status={deal.stage}>{deal.stage}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Assigned Agent: {deal.agent?.name} • Expected Close: {formatDate(deal.expectedCloseDate)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={deal.stage}
            onChange={(e) => handleStageUpdate(e.target.value)}
            className="input-box w-auto py-1.5 text-xs font-bold"
          >
            {stages.map((s) => (
              <option key={s} value={s}>Stage: {s}</option>
            ))}
          </select>
          <button
            onClick={() => setPaymentModal(true)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
          >
            <CreditCard className="w-3.5 h-3.5" /> Record Payment
          </button>
        </div>
      </div>

      {/* Financial Metric Deck */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Contract Value</span>
          <p className="text-xl font-extrabold text-primary-600 mt-1">{formatINR(deal.value)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Paid / Realized</span>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">{formatINR(deal.paidAmount || 0)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Balance Pending</span>
          <p className="text-xl font-extrabold text-amber-600 mt-1">
            {formatINR(Math.max(0, deal.value - (deal.paidAmount || 0)))}
          </p>
        </div>
      </div>

      {/* Linked Entities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer & Property */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Associated Buyer</h3>
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white text-sm">{deal.customer?.name}</p>
              <p className="text-slate-500">{deal.customer?.phone} • {deal.customer?.email}</p>
              <p className="text-slate-500">{deal.customer?.occupation}</p>
            </div>
            <button
              onClick={() => navigate(`/customers/${deal.customer?._id}`)}
              className="mt-3 text-xs font-bold text-primary-600 hover:underline"
            >
              View Full Customer Profile →
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Property Unit</h3>
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white text-sm">{deal.property?.propertyName}</p>
              <p className="text-slate-500">{deal.property?.location}, {deal.property?.city}</p>
              <p className="text-primary-600 font-extrabold">{formatINR(deal.property?.price)}</p>
            </div>
            <button
              onClick={() => navigate(`/properties/${deal.property?._id}`)}
              className="mt-3 text-xs font-bold text-primary-600 hover:underline"
            >
              View Property Listing →
            </button>
          </div>
        </div>

        {/* Payment History & Milestones */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Deal Payment Transactions</h3>
            <button
              onClick={() => setPaymentModal(true)}
              className="text-xs font-bold text-emerald-600 hover:underline"
            >
              + Add Payment
            </button>
          </div>

          <div className="space-y-3">
            {(!deal.payments || deal.payments.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-6">No payment records logged for this deal yet.</p>
            ) : (
              deal.payments.map((p) => (
                <div key={p._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white">{p.paymentMethod} • #{p.receiptNumber}</h5>
                    <span className="text-[10px] text-slate-400">{formatDate(p.date)} • {p.transactionId}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-emerald-600">{formatINR(p.amount)}</span>
                    <p className="text-[10px] text-emerald-500 font-bold">{p.status}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Deal Pipeline Audit Timeline */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Deal Pipeline Audit History</h3>
        <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {(deal.timeline || []).map((t, idx) => (
            <div key={idx} className="relative">
              <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-white dark:ring-slate-900" />
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.stage}</h5>
                <p className="text-xs text-slate-500">{t.notes}</p>
                <span className="text-[10px] text-slate-400">{formatDateTime(t.date)} • {t.by || 'Agent'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <QuickAddModal
        isOpen={paymentModal}
        initialType="payment"
        onClose={() => setPaymentModal(false)}
        onSuccess={fetchDeal}
      />
    </div>
  );
};