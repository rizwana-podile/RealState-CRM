import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, IndianRupee, AlertCircle, CheckCircle2, ArrowDownLeft, Plus } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR, formatDate } from '../../utils/formatters';
import { QuickAddModal } from '../../components/modals/QuickAddModal';

export const FinanceDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState(false);
  const navigate = useNavigate();

  const fetchFinanceData = async () => {
    try {
      const res = await api.get('/dashboard/finance');
      if (res.data.success) setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, recentPayments, pendingPaymentsList } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Finance & Collections Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Cashflow receipts, pending milestones, and financial ledgers</p>
        </div>
        <button
          onClick={() => setPaymentModal(true)}
          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatINR(kpis?.totalRevenue || 0)} subtitle="Won sales volume" icon={IndianRupee} color="emerald" />
        <StatCard title="Collected Amount" value={formatINR(kpis?.collectedAmount || 0)} subtitle="Realized in bank" icon={CheckCircle2} color="blue" to="/finance/payments" />
        <StatCard title="Pending Amount" value={formatINR(kpis?.pendingAmount || 0)} subtitle="Awaiting clearing" icon={AlertCircle} color="amber" to="/finance/payments?status=Pending" />
        <StatCard title="Average Deal Value" value={formatINR(kpis?.averageDealValue || 0)} subtitle="Per closed contract" icon={CreditCard} color="indigo" />
      </div>

      {/* Tables: Recent Collections & Pending Overdues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Realized Collections</h3>
            <button onClick={() => navigate('/finance/payments')} className="text-xs text-primary-600 hover:underline font-bold">
              Ledger
            </button>
          </div>
          <div className="space-y-3">
            {(recentPayments || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{p.customer?.name}</h5>
                  <span className="text-[10px] text-slate-400">{p.paymentMethod} • {p.transactionId}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600">{formatINR(p.amount)}</span>
                  <p className="text-[10px] text-slate-400">{formatDate(p.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pending Milestone Approvals</h3>
            <button onClick={() => navigate('/finance/payments?status=Pending')} className="text-xs text-amber-600 hover:underline font-bold">
              Follow-up
            </button>
          </div>
          <div className="space-y-3">
            {(pendingPaymentsList || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{p.customer?.name}</h5>
                  <span className="text-[10px] text-slate-400">{p.deal?.title}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-amber-600">{formatINR(p.amount)}</span>
                  <p className="text-[10px] text-amber-500 font-semibold">Pending</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <QuickAddModal
        isOpen={paymentModal}
        initialType="payment"
        onClose={() => setPaymentModal(false)}
        onSuccess={fetchFinanceData}
      />
    </div>
  );
};