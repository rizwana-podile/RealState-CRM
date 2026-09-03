import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  Users,
  Building,
  Handshake,
  TrendingUp,
  MapPin,
  Calendar,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR, formatDate } from '../../utils/formatters';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="cards" count={4} />
        <SkeletonLoader type="table" />
      </div>
    );
  }

  const { kpis, charts, recentLeads, recentDeals, upcomingVisits, pendingPayments, topAgents } = data || {};

  const COLORS = ['#4f6bf5', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Executive Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time real estate sales, customer acquisition & portfolio intelligence
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Live Sync
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue (Won)"
          value={formatINR(kpis?.totalRevenue || 0)}
          subtitle="All closed contracts"
          icon={IndianRupee}
          color="emerald"
          trend="+18.4% vs last Q"
          to="/finance/payments"
        />
        <StatCard
          title="Total Leads"
          value={kpis?.totalLeads || 0}
          subtitle={`${kpis?.convertedLeads || 0} Converted (${kpis?.conversionRate || 0}%)`}
          icon={Users}
          color="blue"
          to="/leads"
        />
        <StatCard
          title="Active Deals"
          value={kpis?.activeDeals || 0}
          subtitle={`${kpis?.closedDeals || 0} Closed Won`}
          icon={Handshake}
          color="indigo"
          to="/deals"
        />
        <StatCard
          title="Total Properties"
          value={kpis?.totalProperties || 0}
          subtitle={`${kpis?.availableProperties || 0} Units Available`}
          icon={Building}
          color="amber"
          to="/properties"
        />
      </div>

      {/* Secondary Financial Quick KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => navigate('/finance/payments')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl cursor-pointer hover:border-primary-400 transition-colors"
        >
          <span className="text-[11px] text-slate-500 font-medium">Collected Cashflow</span>
          <p className="text-base font-bold text-emerald-600 mt-0.5">{formatINR(kpis?.totalCollected || 0)}</p>
        </div>
        <div
          onClick={() => navigate('/finance/payments?status=Pending')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl cursor-pointer hover:border-amber-400 transition-colors"
        >
          <span className="text-[11px] text-slate-500 font-medium">Pending Collections</span>
          <p className="text-base font-bold text-amber-600 mt-0.5">{formatINR(kpis?.totalPending || 0)}</p>
        </div>
        <div
          onClick={() => navigate('/customers')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl cursor-pointer hover:border-primary-400 transition-colors"
        >
          <span className="text-[11px] text-slate-500 font-medium">Total Customers</span>
          <p className="text-base font-bold text-indigo-600 mt-0.5">{kpis?.totalCustomers || 0} onboarded</p>
        </div>
        <div
          onClick={() => navigate('/properties?status=Available')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl cursor-pointer hover:border-emerald-400 transition-colors"
        >
          <span className="text-[11px] text-slate-500 font-medium">Ready Inventory</span>
          <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{kpis?.availableProperties || 0} listed</p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Revenue Performance</h3>
              <p className="text-xs text-slate-400">Total deal value closed across recent months</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-lg">
              ₹ 3.10 Cr Run-rate
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.monthlyRevenue || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415520" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Revenue']}
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" fill="#4f6bf5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Sources Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Lead Acquisition Channel</h3>
            <p className="text-xs text-slate-400 mb-3">Where top buyers originate</p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.leadSources || []}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {(charts?.leadSources || []).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
            {(charts?.leadSources || []).slice(0, 4).map((src, i) => (
              <div key={i} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-slate-600 dark:text-slate-400 truncate">{src._id}: <b>{src.count}</b></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Pipeline Funnel & Agent Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deal Pipeline Funnel Stages */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Pipeline Distribution</h3>
              <p className="text-xs text-slate-400">Deals across all 9 Kanban workflow stages</p>
            </div>
            <button
              onClick={() => navigate('/deals')}
              className="text-xs font-bold text-primary-600 hover:underline"
            >
              Open Pipeline →
            </button>
          </div>
          <div className="space-y-2.5">
            {(charts?.pipelineStages || []).slice(0, 6).map((stg, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">{stg.stage}</span>
                  <span className="text-slate-500">
                    {stg.count} deals • {formatINR(stg.value)}
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary-600 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, (stg.count / 5) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Agents */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Top Sales Agents</h3>
            <button onClick={() => navigate('/agents')} className="text-xs text-primary-600 hover:underline">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {(topAgents || []).map((agent, i) => (
              <div
                key={agent.id}
                onClick={() => navigate(`/agents/${agent.id}`)}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold text-slate-400 w-4">#{i + 1}</span>
                  <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{agent.name}</h5>
                    <span className="text-[11px] text-slate-500">{agent.dealsClosed} deals closed</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600">{formatINR(agent.revenue)}</span>
                  <p className="text-[10px] text-slate-400">{agent.conversionRate}% conv.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables: Recent Leads & Recent Deals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Leads Captured</h3>
            <button onClick={() => navigate('/leads')} className="text-xs font-bold text-primary-600 hover:underline">
              All Leads
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="pb-2">Lead Name</th>
                  <th className="pb-2">City</th>
                  <th className="pb-2">Budget</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(recentLeads || []).map((lead) => (
                  <tr
                    key={lead._id}
                    onClick={() => navigate(`/leads/${lead._id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{lead.name}</td>
                    <td className="py-2.5 text-slate-500">{lead.location}</td>
                    <td className="py-2.5 font-bold text-slate-700 dark:text-slate-300">{formatINR(lead.budget)}</td>
                    <td className="py-2.5"><Badge status={lead.status}>{lead.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Site Visits */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Site Visits</h3>
            <button onClick={() => navigate('/activities/site-visits')} className="text-xs font-bold text-primary-600 hover:underline">
              Visits Calendar
            </button>
          </div>
          <div className="space-y-3">
            {(upcomingVisits || []).map((v) => (
              <div
                key={v._id}
                onClick={() => navigate('/activities/site-visits')}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
              >
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                    {v.property?.propertyName || 'Property Visit'}
                  </h5>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Client: {v.customer?.name} • Agent: {v.agent?.name}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-primary-600">{formatDate(v.date)}</span>
                  <p className="text-[10px] text-slate-400">{v.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};