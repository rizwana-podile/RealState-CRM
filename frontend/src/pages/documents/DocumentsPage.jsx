import React, { useState, useEffect } from 'react';
import { FileText, Plus, CheckCircle, XCircle, Search, ShieldCheck, Download } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [newDoc, setNewDoc] = useState({ name: '', type: 'Agreement', fileSize: '2.4 MB', status: 'Pending' });

  const { addToast } = useNotifications();

  const fetchDocs = async () => {
    setLoading(true);
    try {
      let q = '/documents';
      if (typeFilter !== 'All') q += `?type=${typeFilter}`;
      const res = await api.get(q);
      if (res.data.success) setDocuments(res.data.data);
    } catch (err) {
      addToast('Failed to load documents', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [typeFilter]);

  const updateStatus = async (id, status) => {
    try {
      const res = await api.patch(`/documents/${id}/status`, { status });
      if (res.data.success) {
        addToast(`Document marked as ${status}`, 'success');
        fetchDocs();
      }
    } catch (err) {
      addToast('Status update failed', 'error');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/documents', newDoc);
      if (res.data.success) {
        addToast('Document metadata recorded successfully', 'success');
        setModalOpen(false);
        fetchDocs();
      }
    } catch (err) {
      addToast('Failed to create document record', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Document Management & Compliance</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Store, audit, and verify KYC ID proofs, sale agreements, floor plans, and property title deeds
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Document Record
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Showing {documents.length} Managed Files
        </span>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-box w-auto text-xs py-2"
        >
          <option value="All">All Document Classes</option>
          <option value="ID Proof">ID Proof (KYC)</option>
          <option value="Agreement">Sale Agreement</option>
          <option value="Contract">Builder Contract</option>
          <option value="Property Documents">Property Title Deeds</option>
          <option value="Payment Receipt">Payment Receipt</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents uploaded"
          message="Record a buyer KYC document or sale contract draft."
          actionText="Add Document Record"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-bold">Document Name</th>
                <th className="py-3.5 px-4 font-bold">Classification</th>
                <th className="py-3.5 px-4 font-bold">Associated Entity</th>
                <th className="py-3.5 px-4 font-bold">File Size</th>
                <th className="py-3.5 px-4 font-bold">Compliance Status</th>
                <th className="py-3.5 px-4 font-bold text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {documents.map((d) => (
                <tr key={d._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary-500 shrink-0" />
                    <span>{d.name}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-semibold">{d.type}</td>
                  <td className="py-3 px-4 text-slate-500 truncate max-w-[200px]">
                    {d.customer?.name || d.property?.propertyName || 'General Entity'}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono">{d.fileSize}</td>
                  <td className="py-3 px-4">
                    <Badge status={d.status}>{d.status}</Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {d.status !== 'Verified' && (
                        <button
                          onClick={() => updateStatus(d._id, 'Verified')}
                          className="px-2 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 rounded-lg text-[11px] font-bold hover:bg-emerald-100"
                        >
                          Verify ✓
                        </button>
                      )}
                      {d.status !== 'Rejected' && (
                        <button
                          onClick={() => updateStatus(d._id, 'Rejected')}
                          className="px-2 py-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg text-[11px]"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Compliance Document"
        subtitle="Catalog and attach documentation metadata"
      >
        <form onSubmit={handleUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold mb-1">Document Title *</label>
            <input
              required
              value={newDoc.name}
              onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
              className="input-box"
              placeholder="e.g. Sale Agreement Draft - Aparna CyberLife"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Type Classification</label>
              <select
                value={newDoc.type}
                onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
                className="input-box"
              >
                <option value="Agreement">Sale Agreement</option>
                <option value="ID Proof">ID Proof (Aadhaar/PAN)</option>
                <option value="Contract">Builder Contract</option>
                <option value="Property Documents">Property Title Deeds</option>
                <option value="Payment Receipt">Payment Receipt</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Estimated Size</label>
              <input
                value={newDoc.fileSize}
                onChange={(e) => setNewDoc({ ...newDoc, fileSize: e.target.value })}
                className="input-box"
                placeholder="2.4 MB"
              />
            </div>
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
              Save Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};