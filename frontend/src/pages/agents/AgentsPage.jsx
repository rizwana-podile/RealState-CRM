import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Plus, Search, Phone, Mail, MapPin, Award, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { Modal } from '../../components/common/Modal';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';

export const AgentsPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', phone: '', location: 'Hyderabad', password: 'Agent@123' });

  const { addToast } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users?role=AGENT');
      if (res.data.success) {
        setAgents(res.data.data);
      }
    } catch (err) {
      addToast('Failed to load agents', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/users', newAgent);
      if (res.data.success) {
        addToast('Sales agent onboarded successfully', 'success');
        setAddModalOpen(false);
        fetchAgents();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create agent', 'error');
    }
  };

  const handleToggleStatus = async (agentId, e) => {
    e.stopPropagation();
    try {
      const res = await api.delete(`/users/${agentId}`);
      if (res.data.success) {
        addToast(res.data.message, 'success');
        fetchAgents();
      }
    } catch (err) {
      addToast('Failed to update agent status', 'error');
    }
  };

  const filteredAgents = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sales Agents & Team Roster</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active brokerage team, assigned portfolios, and individual conversion statistics
          </p>
        </div>
        {['ADMIN', 'MANAGER'].includes(user?.role) && (
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" /> Onboard Agent
          </button>
        )}
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search agents by name, email, regional hub..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
        />
      </div>

      {loading ? (
        <SkeletonLoader type="cards" count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((ag) => (
            <div
              key={ag._id}
              onClick={() => navigate(`/agents/${ag._id}`)}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-primary-400 dark:hover:border-primary-600 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={ag.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'}
                      alt={ag.name}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-primary-500/20"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{ag.name}</h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {ag.location || 'Hub Unassigned'}
                      </p>
                    </div>
                  </div>
                  <Badge status={ag.status}>{ag.status}</Badge>
                </div>

                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 py-2 border-y border-slate-100 dark:border-slate-800">
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {ag.phone || '—'}
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {ag.email}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Deals Closed</span>
                  <p className="font-extrabold text-primary-600">{ag.metrics?.dealsClosed || 0} deals</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Revenue</span>
                  <p className="font-extrabold text-emerald-600">{formatINR(ag.metrics?.revenueGenerated || 0)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onboard Agent Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Onboard New Sales Agent"
        subtitle="Add a licensed agent to the EstateFlow CRM"
      >
        <form onSubmit={handleCreateAgent} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
            <input
              required
              value={newAgent.name}
              onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
              className="input-box"
              placeholder="e.g. Ananya Deshmukh"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
            <input
              required
              type="email"
              value={newAgent.email}
              onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
              className="input-box"
              placeholder="ananya.agent@estateflow.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                value={newAgent.phone}
                onChange={(e) => setNewAgent({ ...newAgent, phone: e.target.value })}
                className="input-box"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">City Hub</label>
              <input
                value={newAgent.location}
                onChange={(e) => setNewAgent({ ...newAgent, location: e.target.value })}
                className="input-box"
                placeholder="Hyderabad"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Initial Password</label>
            <input
              required
              type="password"
              value={newAgent.password}
              onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
              className="input-box"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};