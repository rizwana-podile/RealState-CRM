import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Users, Handshake, IndianRupee, MapPin, CheckCircle, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR } from '../../utils/formatters';

export const ManagerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchManagerData = async () => {
      try {
        const res = await api.get('/dashboard/manager');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchManagerData();
  }, []);

  if (loading) return <SkeletonLoader type="table" />;

  const { kpis, agentLeaderboard, recentDeals } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sales Team & Performance Dashboard</h1>
        <p className="text-xs text-slate-500 mt-1">Real-time team revenue, pipeline velocity, and agent leaderboard</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Team Leads" value={kpis?.teamLeads || 0} subtitle={`${kpis?.qualifiedLeads || 0} Qualified`} icon={Users} color="blue" to="/leads" />
        <StatCard title="Active Deals" value={kpis?.activeDeals || 0} subtitle={`${kpis?.closedDeals || 0} Closed Won`} icon={Handshake} color="indigo" to="/deals" />
        <StatCard title="Team Revenue" value={formatINR(kpis?.teamRevenue || 0)} subtitle={`${kpis?.conversionRate || 0}% overall conversion`} icon={IndianRupee} color="emerald" to="/reports" />
        <StatCard title="Site Visits" value={kpis?.siteVisits || 0} subtitle={`${kpis?.pendingFollowUps || 0} Pending follow-ups`} icon={MapPin} color="amber" to="/activities/site-visits" />
      </div>

      {/* Agent Leaderboard Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Agent Performance Leaderboard</h3>
            <p className="text-xs text-slate-400">Ranked by closed revenue generation</p>
          </div>
          <button onClick={() => navigate('/agents')} className="text-xs font-bold text-primary-600 hover:underline">
            Manage Agents
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="pb-3">Rank & Agent</th>
                <th className="pb-3">Assigned Leads</th>
                <th className="pb-3">Qualified</th>
                <th className="pb-3">Site Visits</th>
                <th className="pb-3">Deals Won</th>
                <th className="pb-3">Revenue Closed</th>
                <th className="pb-3">Conversion Rate</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(agentLeaderboard || []).map((ag, idx) => (
                <tr key={ag._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 flex items-center gap-3">
                    <span className="font-extrabold text-slate-400 text-xs w-4">#{idx + 1}</span>
                    <img src={ag.avatar} alt={ag.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white">{ag.name}</h5>
                      <span className="text-[10px] text-slate-400">{ag.email}</span>
                    </div>
                  </td>
                  <td className="py-3 font-semibold">{ag.leads}</td>
                  <td className="py-3 text-blue-600 font-semibold">{ag.qualified}</td>
                  <td className="py-3 font-semibold">{ag.siteVisits}</td>
                  <td className="py-3 font-semibold">{ag.deals}</td>
                  <td className="py-3 font-bold text-emerald-600">{formatINR(ag.revenue)}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                      {ag.conversionRate}%
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => navigate(`/agents/${ag._id}`)}
                      className="px-2.5 py-1 text-[11px] font-bold text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950 rounded-lg transition-colors"
                    >
                      View Stats
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};