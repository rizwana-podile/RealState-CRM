import React, { useState, useEffect, useCallback } from 'react';
import { CheckSquare, Plus, CheckCircle2, Calendar, Clock, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { addToast } = useNotifications();

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      let q = '/tasks';
      if (statusFilter !== 'All') q += `?status=${statusFilter}`;
      const res = await api.get(q);
      if (res.data.success) setTasks(res.data.data);
    } catch (err) {
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, addToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const toggleTask = async (task) => {
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
      if (res.data.success) {
        addToast(`Task marked as ${newStatus}`, 'success');
        fetchTasks();
      }
    } catch (err) {
      addToast('Failed to update task', 'error');
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      addToast('Task deleted', 'success');
      fetchTasks();
    } catch (err) {
      addToast('Failed to delete task', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Task Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational action items, title drafting, KYC verification and closings
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {tasks.length} Action Items
        </span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-box w-auto text-xs py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader type="table" />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          message="Create a new task to stay organized with buyer and property workflows."
          actionText="Add Task"
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((t) => {
            const isCompleted = t.status === 'Completed';
            return (
              <div
                key={t._id}
                className={`p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between transition-all ${
                  isCompleted ? 'opacity-60 bg-slate-50/50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isCompleted}
                    onChange={() => toggleTask(t)}
                    className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 cursor-pointer"
                  />
                  <div>
                    <h4 className={`text-xs font-bold ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {t.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Assigned to: {t.assignedUser?.name || 'Agent'} • Due: {formatDate(t.dueDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge status={t.priority}>{t.priority}</Badge>
                  <button
                    onClick={() => deleteTask(t._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="task"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchTasks}
      />
    </div>
  );
};