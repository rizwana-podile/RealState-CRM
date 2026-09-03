import React, { useState, useEffect } from 'react';
import { Megaphone, Users, Globe, Share2, Target, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR } from '../../utils/formatters';

export const MarketingDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMktData = async () => {
      try {
        const res = await api.get('/dashboard/marketing');
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMktData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, campaigns } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Marketing & Acquisition Dashboard</h1>
        <p className="text-xs text-slate-500 mt-1">Campaign attribution, lead generation funnels, and channel ROI</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads Acquired" value={kpis?.totalLeads || 0} subtitle={`${kpis?.leadsThisMonth || 0} this month`} icon={Users} color="blue" to="/leads" />
        <StatCard title="Website Leads" value={kpis?.websiteLeads || 0} subtitle="Direct portal inquiries" icon={Globe} color="indigo" />
        <StatCard title="Social / Portal Leads" value={kpis?.socialMediaLeads || 0} subtitle="Ads & property portals" icon={Share2} color="amber" />
        <StatCard title="Conversion Rate" value={`${kpis?.conversionRate || 0}%`} subtitle={`Top: ${kpis?.bestLeadSource}`} icon={TrendingUp} color="emerald" />
      </div>

      {/* Campaigns Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Marketing Campaigns & Channel Spend</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="pb-3">Campaign Name</th>
                <th className="pb-3">Platform</th>
                <th className="pb-3">Budget</th>
                <th className="pb-3">Spent</th>
                <th className="pb-3">Leads</th>
                <th className="pb-3">Conversions</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(campaigns || []).map((c) => (
                <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 font-bold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{c.platform}</td>
                  <td className="py-3 font-semibold">{formatINR(c.budget)}</td>
                  <td className="py-3 font-semibold text-slate-500">{formatINR(c.spent)}</td>
                  <td className="py-3 font-bold text-primary-600">{c.leadsGenerated}</td>
                  <td className="py-3 font-bold text-emerald-600">{c.conversions}</td>
                  <td className="py-3"><Badge status={c.status}>{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};