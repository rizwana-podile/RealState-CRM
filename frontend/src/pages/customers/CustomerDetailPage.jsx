import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Building2,
  Handshake,
  CreditCard,
  FileText,
  Calendar,
  MessageSquare,
  Clock,
  Plus,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { formatINR, formatDate, formatDateTime } from '../../utils/formatters';

export const CustomerDetailPage = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('deals');
  const [quickModal, setQuickModal] = useState({ open: false, type: 'deal' });
  const navigate = useNavigate();

  const fetchCustomerDetails = async () => {
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.data.success) {
        setCustomer(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  if (loading) return <SkeletonLoader type="cards" count={3} />;
  if (!customer) return <p className="text-center py-10 text-slate-500">Customer not found.</p>;

  const tabs = [
    { id: 'deals', label: `Deals (${customer.deals?.length || 0})`, icon: Handshake },
    { id: 'properties', label: `Properties (${customer.interestedProperties?.length || 0})`, icon: Building2 },
    { id: 'visits', label: `Visits (${customer.siteVisits?.length || 0})`, icon: Calendar },
    { id: 'payments', label: `Payments (${customer.payments?.length || 0})`, icon: CreditCard },
    { id: 'comms', label: `Communications (${customer.communications?.length || 0})`, icon: MessageSquare },
    { id: 'documents', label: `Documents (${customer.documents?.length || 0})`, icon: FileText },
    { id: 'timeline', label: 'Timeline', icon: Clock },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/customers')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{customer.name}</h1>
              <Badge status={customer.status}>{customer.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {customer.occupation || 'Client'} • Assigned to: {customer.assignedAgent?.name || 'Unassigned'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setQuickModal({ open: true, type: 'deal' })}
            className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Deal
          </button>
          <button
            onClick={() => setQuickModal({ open: true, type: 'siteVisit' })}
            className="px-3.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold"
          >
            + Site Visit
          </button>
        </div>
      </div>

      {/* Overview Specs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Budget</span>
          <p className="text-base font-extrabold text-emerald-600 mt-0.5">{formatINR(customer.budget)}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Contact Phone</span>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{customer.phone}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Email</span>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">{customer.email || '—'}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">City / Address</span>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">{customer.address || '—'}</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-bold border-b-2 transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs min-h-[300px]">
        {/* DEALS TAB */}
        {activeTab === 'deals' && (
          <div className="space-y-3">
            {(!customer.deals || customer.deals.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8">No deals registered for this customer yet.</p>
            ) : (
              customer.deals.map((d) => (
                <div
                  key={d._id}
                  onClick={() => navigate(`/deals/${d._id}`)}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{d.title}</h5>
                    <span className="text-[11px] text-slate-500">{d.property?.propertyName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-emerald-600">{formatINR(d.value)}</span>
                    <div className="mt-1"><Badge status={d.stage}>{d.stage}</Badge></div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PROPERTIES TAB */}
        {activeTab === 'properties' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(!customer.interestedProperties || customer.interestedProperties.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8 col-span-2">No shortlisted properties linked.</p>
            ) : (
              customer.interestedProperties.map((p) => (
                <div
                  key={p._id}
                  onClick={() => navigate(`/properties/${p._id}`)}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{p.propertyName}</h5>
                    <p className="text-[11px] text-slate-500">{p.location}, {p.city}</p>
                  </div>
                  <span className="text-xs font-extrabold text-primary-600">{formatINR(p.price)}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* SITE VISITS TAB */}
        {activeTab === 'visits' && (
          <div className="space-y-3">
            {(!customer.siteVisits || customer.siteVisits.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8">No site visits on record.</p>
            ) : (
              customer.siteVisits.map((v) => (
                <div key={v._id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white">{v.property?.propertyName}</h5>
                    <p className="text-[11px] text-slate-500">Conducted by: {v.agent?.name} • {v.notes}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-primary-600">{formatDate(v.date)}</span>
                    <p className="text-[10px] text-slate-400">{v.time}</p>
                    <Badge status={v.status} className="mt-1">{v.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-3">
            {(!customer.payments || customer.payments.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8">No payment receipts on record.</p>
            ) : (
              customer.payments.map((p) => (
                <div key={p._id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white">Receipt #{p.receiptNumber}</h5>
                    <p className="text-[11px] text-slate-500">{p.paymentMethod} • Txn: {p.transactionId}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-emerald-600">{formatINR(p.amount)}</span>
                    <p className="text-[10px] text-slate-400">{formatDate(p.date)}</p>
                    <Badge status={p.status} className="mt-1">{p.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* COMMUNICATIONS TAB */}
        {activeTab === 'comms' && (
          <div className="space-y-3">
            {(!customer.communications || customer.communications.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8">No communication logs recorded.</p>
            ) : (
              customer.communications.map((c) => (
                <div key={c._id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                    <span>{c.type}: {c.subject}</span>
                    <span className="text-slate-400 text-[10px]">{formatDate(c.date)}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{c.notes}</p>
                  <p className="text-[10px] text-primary-600">Outcome: {c.outcome}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(!customer.documents || customer.documents.length === 0) ? (
              <p className="text-xs text-slate-400 text-center py-8 col-span-2">No documents attached.</p>
            ) : (
              customer.documents.map((doc) => (
                <div key={doc._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white">{doc.name}</h5>
                    <span className="text-[10px] text-slate-400">{doc.type} • {doc.fileSize}</span>
                  </div>
                  <Badge status={doc.status}>{doc.status}</Badge>
                </div>
              ))
            )}
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {(customer.timeline || []).map((t, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-white dark:ring-slate-900" />
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">{t.action}</h5>
                  <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                  <span className="text-[10px] text-slate-400">{formatDateTime(t.date)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <QuickAddModal
        isOpen={quickModal.open}
        initialType={quickModal.type}
        onClose={() => setQuickModal({ open: false, type: 'deal' })}
        onSuccess={fetchCustomerDetails}
      />
    </div>
  );
};