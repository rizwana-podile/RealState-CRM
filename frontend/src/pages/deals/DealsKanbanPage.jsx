import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Handshake,
  Plus,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Building,
  User,
  DollarSign,
  Filter,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const DealsKanbanPage = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedDealId, setDraggedDealId] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const stages = [
    'New Opportunity',
    'Qualified',
    'Property Shortlisted',
    'Site Visit',
    'Negotiation',
    'Agreement',
    'Payment',
    'Closed Won',
    'Closed Lost',
  ];

  const fetchDeals = useCallback(async () => {
    try {
      const res = await api.get('/deals');
      if (res.data.success) {
        setDeals(res.data.data);
      }
    } catch (err) {
      addToast('Failed to load deals', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  // Handle stage change API call
  const moveStage = async (dealId, targetStage) => {
    try {
      const res = await api.patch(`/deals/${dealId}/stage`, { stage: targetStage });
      if (res.data.success) {
        setDeals((prev) =>
          prev.map((d) => (d._id === dealId ? { ...d, stage: targetStage } : d))
        );
        addToast(`Deal advanced to ${targetStage}`, 'success');
      }
    } catch (err) {
      addToast('Failed to update deal stage', 'error');
    }
  };

  // Drag and Drop handlers
  const handleDragStart = (dealId) => {
    setDraggedDealId(dealId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (stage) => {
    if (draggedDealId) {
      moveStage(draggedDealId, stage);
      setDraggedDealId(null);
    }
  };

  if (loading) return <SkeletonLoader type="cards" count={4} />;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Deals & Sales Pipeline</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Interactive Kanban board with drag-and-drop stage updates across {deals.length} deals
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Deal
        </button>
      </div>

      {/* Kanban Board Container */}
      <div className="flex gap-4 overflow-x-auto pb-6 min-h-[70vh]">
        {stages.map((stage, sIdx) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const stageTotal = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);

          return (
            <div
              key={stage}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(stage)}
              className="w-72 shrink-0 flex flex-col bg-slate-100/70 dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 max-h-[82vh]"
            >
              {/* Column Header */}
              <div className="pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate">
                    {stage}
                  </h4>
                  <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold flex items-center justify-center">
                    {stageDeals.length}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-primary-600 dark:text-primary-400 mt-1">
                  {formatINR(stageTotal)}
                </p>
              </div>

              {/* Deals Cards List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {stageDeals.map((deal) => (
                  <div
                    key={deal._id}
                    draggable
                    onDragStart={() => handleDragStart(deal._id)}
                    onClick={() => navigate(`/deals/${deal._id}`)}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 shadow-2xs hover:shadow-md hover:border-primary-400 dark:hover:border-primary-600 cursor-grab active:cursor-grabbing transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {deal.title}
                      </h5>
                      <Badge status={deal.priority} className="text-[9px] py-0">
                        {deal.priority}
                      </Badge>
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-500">
                      <p className="truncate font-medium text-slate-700 dark:text-slate-300">
                        👤 {deal.customer?.name}
                      </p>
                      <p className="truncate">
                        🏢 {deal.property?.propertyName}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-600">
                        {formatINR(deal.value)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {deal.agent?.name?.split(' ')[0]}
                      </span>
                    </div>

                    {/* Quick Move Stage Arrows */}
                    <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400" onClick={(e) => e.stopPropagation()}>
                      {sIdx > 0 ? (
                        <button
                          onClick={() => moveStage(deal._id, stages[sIdx - 1])}
                          className="hover:text-slate-800 dark:hover:text-white p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                          title={`Move back to ${stages[sIdx - 1]}`}
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                      ) : <span />}

                      {sIdx < stages.length - 1 && (
                        <button
                          onClick={() => moveStage(deal._id, stages[sIdx + 1])}
                          className="hover:text-primary-600 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-0.5 font-bold"
                          title={`Advance to ${stages[sIdx + 1]}`}
                        >
                          Advance <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="deal"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchDeals}
      />
    </div>
  );
};