import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Handshake, TrendingUp, DollarSign, Award, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR } from '../../utils/formatters';

export const SalesDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSalesData = async () => {
      try {
        const res = await api.get('/dashboard/sales');
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSalesData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, funnel, recentDeals } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sales Pipeline & Deal Funnel</h1>
          <p className="text-xs text-slate-500 mt-1">Full-cycle deal progression, stage conversion, and closing velocity</p>
        </div>
        <button
          onClick={() => navigate('/deals')}
          className="px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
        >
          <Handshake className="w-4 h-4" /> Open Kanban Board
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pipeline Total Value" value={formatINR(kpis?.totalPipelineValue || 0)} subtitle="All active opportunities" icon={DollarSign} color="indigo" />
        <StatCard title="Total Deals In Motion" value={kpis?.totalDeals || 0} subtitle={`${kpis?.wonDeals || 0} Deals Won`} icon={Handshake} color="blue" to="/deals" />
        <StatCard title="Closed Won Revenue" value={formatINR(kpis?.wonRevenue || 0)} subtitle="Secured contracts" icon={TrendingUp} color="emerald" />
        <StatCard title="Pipeline Win Rate" value={`${kpis?.winRate || 0}%`} subtitle="Closed Won vs Lost" icon={Award} color="amber" />
      </div>

      {/* Visual Pipeline Funnel Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Pipeline Velocity by Workflow Stage</h3>
        <div className="space-y-3">
          {(funnel || []).map((stage, i) => {
            const widthPct = Math.max(10, Math.min(100, (stage.count / (kpis?.totalDeals || 1)) * 100));
            return (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white">{i + 1}. {stage.stage}</span>
                  <span className="font-semibold text-slate-500">{stage.count} deals • {formatINR(stage.value)}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-600 to-indigo-500 rounded-full"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};