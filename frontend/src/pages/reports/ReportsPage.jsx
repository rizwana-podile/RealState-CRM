import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Calendar, Filter, TrendingUp, Users, Building, CreditCard, Award } from 'lucide-react';
import api from '../../services/api';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR, formatDate, exportToCSV } from '../../utils/formatters';

export const ReportsPage = () => {
  const [activeReport, setActiveReport] = useState('sales'); // 'sales' | 'leads' | 'agents' | 'properties' | 'finance'
  const [dateFilter, setDateFilter] = useState('Month');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/${activeReport}?dateFilter=${dateFilter}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeReport, dateFilter]);

  const handleExport = () => {
    if (!data) return;
    const records = data.records || data;
    if (Array.isArray(records) && records.length > 0) {
      exportToCSV(`EstateFlow_${activeReport}_Report_${dateFilter}`, records);
    }
  };

  const reportTypes = [
    { id: 'sales', label: 'Sales Report', icon: TrendingUp },
    { id: 'leads', label: 'Lead Acquisition Report', icon: Users },
    { id: 'agents', label: 'Agent Brokerage Report', icon: Award },
    { id: 'properties', label: 'Property Inventory Report', icon: Building },
    { id: 'finance', label: 'Financial Collections Report', icon: CreditCard },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Enterprise Business Intelligence & Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit-grade performance metrics with CSV data export
          </p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filter and Category Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Report Selector Pills */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {reportTypes.map((rep) => {
            const Icon = rep.icon;
            return (
              <button
                key={rep.id}
                onClick={() => setActiveReport(rep.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeReport === rep.id
                    ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{rep.label}</span>
              </button>
            );
          })}
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-box w-auto text-xs py-1.5"
          >
            <option value="Today">Today</option>
            <option value="Week">This Week</option>
            <option value="Month">This Month</option>
            <option value="Quarter">This Quarter</option>
            <option value="Year">This Year</option>
          </select>
        </div>
      </div>

      {/* Summary KPI Highlights */}
      {data?.summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(data.summary).map(([k, v]) => (
            <div key={k} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {k.replace(/([A-Z])/g, ' $1')}
              </span>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                {typeof v === 'number' && v > 99999 ? formatINR(v) : v}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Records Table */}
      {loading ? (
        <SkeletonLoader type="table" />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 overflow-x-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
              {activeReport} Audit Log ({Array.isArray(data?.records || data) ? (data?.records || data).length : 0} Rows)
            </h3>
            <span className="text-[11px] text-slate-400">Showing filtered timeframe: {dateFilter}</span>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-3">Reference / Item</th>
                <th className="py-3 px-3">Primary Entity</th>
                <th className="py-3 px-3">Metric Value</th>
                <th className="py-3 px-3">Status / Category</th>
                <th className="py-3 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(data?.records || data || []).map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                    {row.title || row.name || row.propertyName || row.receiptNumber || `Row #${i + 1}`}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {row.customer?.name || row.assignedAgent?.name || row.email || '—'}
                  </td>
                  <td className="py-2.5 px-3 font-extrabold text-emerald-600">
                    {row.value || row.amount || row.price || row.revenue ? formatINR(row.value || row.amount || row.price || row.revenue) : (row.dealsCount ? `${row.dealsCount} deals` : '—')}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {row.stage || row.status || row.propertyType || `${row.conversionRate || 0}%`}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">
                    {formatDate(row.date || row.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};