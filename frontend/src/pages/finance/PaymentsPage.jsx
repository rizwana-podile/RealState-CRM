import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Plus, Printer, CheckCircle, Clock, AlertTriangle, Search, Filter } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate, formatDateTime } from '../../utils/formatters';
import { LogoIcon } from '../../components/common/Logo';

export const PaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [receiptTarget, setReceiptTarget] = useState(null);

  const { addToast } = useNotifications();

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      let q = '/payments';
      const params = [];
      if (statusFilter !== 'All') params.push(`status=${statusFilter}`);
      if (methodFilter !== 'All') params.push(`paymentMethod=${methodFilter}`);
      if (params.length) q += `?${params.join('&')}`;

      const res = await api.get(q);
      if (res.data.success) {
        setPayments(res.data.data);
      }
    } catch (err) {
      addToast('Failed to load payment transactions', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, methodFilter, addToast]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const updateStatus = async (paymentId, status) => {
    try {
      const res = await api.put(`/payments/${paymentId}`, { status });
      if (res.data.success) {
        addToast(`Payment marked as ${status}`, 'success');
        fetchPayments();
      }
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  const printReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Payment Collections & Ledgers</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Token advances, booking installments, bank wire receipts, and milestone settlements
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Showing {payments.length} Transaction Records
        </span>

        <div className="flex gap-2">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="input-box w-auto text-xs py-2"
          >
            <option value="All">All Modes</option>
            <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
            <option value="UPI">UPI</option>
            <option value="Cheque">Cheque</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-box w-auto text-xs py-2"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment records found"
          message="Record a token advance payment or milestone installment."
          actionText="Record Payment"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Receipt & Transaction</th>
                  <th className="py-3.5 px-4 font-bold">Client Name</th>
                  <th className="py-3.5 px-4 font-bold">Linked Deal / Unit</th>
                  <th className="py-3.5 px-4 font-bold">Amount</th>
                  <th className="py-3.5 px-4 font-bold">Method</th>
                  <th className="py-3.5 px-4 font-bold">Date</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono">
                      <p className="font-bold text-slate-900 dark:text-white">{p.receiptNumber}</p>
                      <span className="text-[10px] text-slate-400">{p.transactionId}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {p.customer?.name}
                    </td>
                    <td className="py-3 px-4 text-slate-500 truncate max-w-[180px]">
                      {p.deal?.title || p.property?.propertyName}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-emerald-600">
                      {formatINR(p.amount)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {p.paymentMethod}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {formatDate(p.date)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={p.status}>{p.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setReceiptTarget(p)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" /> Receipt
                        </button>
                        {p.status === 'Pending' && (
                          <button
                            onClick={() => updateStatus(p._id, 'Paid')}
                            className="px-2 py-1 bg-emerald-600 text-white rounded-lg font-bold"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptTarget && (
        <Modal
          isOpen={!!receiptTarget}
          onClose={() => setReceiptTarget(null)}
          title="Official Payment Receipt"
          subtitle={`EstateFlow CRM Document #${receiptTarget.receiptNumber}`}
          maxWidth="max-w-xl"
        >
          <div id="printable-receipt" className="space-y-6 text-xs p-4 bg-white dark:bg-slate-900 border rounded-2xl">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b">
              <div className="flex items-center gap-3">
                <LogoIcon className="w-10 h-10 shrink-0" />
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">ESTATEFLOW CRM</h3>
                  <p className="text-[11px] text-slate-500">Real Estate Sales & Asset Management</p>
                  <p className="text-[10px] text-slate-400">GSTIN: 36AAACE9876K1ZP</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-emerald-600 font-extrabold text-xs uppercase px-2.5 py-1 bg-emerald-50 rounded-md">
                  PAID IN FULL
                </span>
                <p className="text-[11px] font-mono mt-1">Receipt: {receiptTarget.receiptNumber}</p>
                <p className="text-[10px] text-slate-400">Date: {formatDate(receiptTarget.date)}</p>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-2 gap-4 py-2">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Received From:</span>
                <p className="font-bold text-slate-900 dark:text-white text-sm">{receiptTarget.customer?.name}</p>
                <p className="text-slate-500">{receiptTarget.customer?.phone}</p>
                <p className="text-slate-500">{receiptTarget.customer?.email}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Transaction Ref:</span>
                <p className="font-mono text-slate-800 dark:text-slate-200">{receiptTarget.transactionId}</p>
                <p className="text-slate-500">Mode: {receiptTarget.paymentMethod}</p>
              </div>
            </div>

            {/* Description & Amount */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>{receiptTarget.notes || `Milestone payment towards ${receiptTarget.deal?.title || 'Property Acquisition'}`}</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatINR(receiptTarget.amount)}</span>
              </div>
              <div className="pt-2 border-t flex justify-between font-extrabold text-sm text-emerald-600">
                <span>Total Amount Cleared</span>
                <span>{formatINR(receiptTarget.amount)}</span>
              </div>
            </div>

            <div className="pt-4 flex justify-between items-center text-[10px] text-slate-400 border-t">
              <p>System-generated verifiable digital receipt. EstateFlow CRM.</p>
              <button
                onClick={printReceipt}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>
          </div>
        </Modal>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="payment"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchPayments}
      />
    </div>
  );
};