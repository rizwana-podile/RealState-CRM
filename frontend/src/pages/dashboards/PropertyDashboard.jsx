import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, Tag, CheckCircle2, DollarSign } from 'lucide-react';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR } from '../../utils/formatters';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const PropertyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPropData = async () => {
      try {
        const res = await api.get('/dashboard/property');
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPropData();
  }, []);

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  const { kpis, charts, highValueProperties } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Property & Inventory Management</h1>
          <p className="text-xs text-slate-500 mt-1">Units valuation, listing status, and availability tracking</p>
        </div>
        <button
          onClick={() => navigate('/properties')}
          className="px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
        >
          <Building2 className="w-4 h-4" /> Browse Catalog
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Valuation" value={formatINR(kpis?.totalPropertyValue || 0)} subtitle="All catalog listings" icon={DollarSign} color="emerald" />
        <StatCard title="Total Units" value={kpis?.totalProperties || 0} subtitle={`${kpis?.available || 0} Ready for sale`} icon={Building2} color="blue" to="/properties" />
        <StatCard title="Under Negotiation" value={kpis?.underNegotiation || 0} subtitle={`${kpis?.reserved || 0} Units reserved`} icon={Tag} color="amber" to="/deals" />
        <StatCard title="Sold Units" value={kpis?.sold || 0} subtitle={`${kpis?.rented || 0} Rented out`} icon={CheckCircle2} color="indigo" to="/properties?status=Sold" />
      </div>

      {/* Inventory Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Properties by Asset Class</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.byType || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415520" />
                <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="count" fill="#4f6bf5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Properties by Metropolitan Hub</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.byLocation || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33415520" />
                <XAxis dataKey="city" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* High Value Properties */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Crown Jewel & High-Value Assets</h3>
        <div className="space-y-3">
          {(highValueProperties || []).map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/properties/${p._id}`)}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
            >
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white">{p.propertyName}</h5>
                <span className="text-[11px] text-slate-500">{p.location}, {p.city} • {p.squareFeet} sq.ft</span>
              </div>
              <span className="text-xs font-extrabold text-primary-600">{formatINR(p.price)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};