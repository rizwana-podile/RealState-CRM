import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Award, CheckCircle, TrendingUp, Users, Handshake } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { formatINR } from '../../utils/formatters';

export const AgentDetailPage = () => {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAgent = async () => {
      try {
        const res = await api.get(`/users/${id}`);
        if (res.data.success) {
          setAgent(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgent();
  }, [id]);

  if (loading) return <SkeletonLoader type="cards" count={3} />;
  if (!agent) return <p className="text-center py-10 text-slate-500">Agent not found.</p>;

  const { liveMetrics } = agent;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-200">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/agents')}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-3">
          <img
            src={agent.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'}
            alt={agent.name}
            className="w-12 h-12 rounded-2xl object-cover ring-2 ring-primary-500/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{agent.name}</h1>
              <Badge status={agent.status}>{agent.status}</Badge>
            </div>
            <p className="text-xs text-slate-500">{agent.email} • {agent.phone} • {agent.location}</p>
          </div>
        </div>
      </div>

      {/* Live KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Total Closed Revenue</span>
          <p className="text-lg font-extrabold text-emerald-600 mt-1">{formatINR(liveMetrics?.revenue || 0)}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Assigned Leads</span>
          <p className="text-lg font-extrabold text-primary-600 mt-1">{liveMetrics?.totalLeads || 0} active</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Site Visits Conducted</span>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{liveMetrics?.visitsCount || 0} tours</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Conversion Rate</span>
          <p className="text-lg font-extrabold text-indigo-600 mt-1">{liveMetrics?.conversionRate || 0}%</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Brokerage Performance Review</h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {agent.name} is currently managing {liveMetrics?.totalLeads || 0} client opportunities across {agent.location}.
          With a lifetime closing record of {liveMetrics?.wonDeals || 0} finalized property agreements totaling {formatINR(liveMetrics?.revenue || 0)}, this agent operates at a consistent {liveMetrics?.conversionRate || 0}% qualification-to-sale velocity.
        </p>
      </div>
    </div>
  );
};