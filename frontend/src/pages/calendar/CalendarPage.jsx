import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Clock,
  MapPin,
  PhoneCall,
  CheckSquare,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { formatDate } from '../../utils/formatters';

export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month'); // 'month' | 'week' | 'day'
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const fetchCalendarEvents = async () => {
    setLoading(true);
    try {
      const [vRes, fRes, tRes] = await Promise.all([
        api.get('/site-visits'),
        api.get('/follow-ups'),
        api.get('/tasks'),
      ]);

      const merged = [];
      if (vRes.data.success) {
        vRes.data.data.forEach((v) => {
          merged.push({
            id: v._id,
            title: `Visit: ${v.property?.propertyName || 'Property Tour'}`,
            date: new Date(v.date),
            time: v.time || '10:00 AM',
            type: 'visit',
            subtitle: `Client: ${v.customer?.name || 'Prospect'}`,
            details: v.notes,
            status: v.status,
            raw: v,
          });
        });
      }
      if (fRes.data.success) {
        fRes.data.data.forEach((f) => {
          merged.push({
            id: f._id,
            title: `${f.type}: ${f.lead?.name || f.customer?.name || 'Contact'}`,
            date: new Date(f.date),
            time: f.time || '11:00 AM',
            type: 'followUp',
            subtitle: `Assigned: ${f.agent?.name}`,
            details: f.notes,
            status: f.status,
            raw: f,
          });
        });
      }
      if (tRes.data.success) {
        tRes.data.data.forEach((t) => {
          merged.push({
            id: t._id,
            title: `Task: ${t.title}`,
            date: new Date(t.dueDate),
            time: 'EOD',
            type: 'task',
            subtitle: `Priority: ${t.priority}`,
            details: t.description,
            status: t.status,
            raw: t,
          });
        });
      }

      setEvents(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarEvents();
  }, []);

  const nextPeriod = () => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() + 1);
    else if (view === 'week') d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const prevPeriod = () => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() - 1);
    else if (view === 'week') d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  // Generate days in month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = [];
  for (let i = 0; i < firstDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(new Date(year, month, d));
  }

  const getEventsForDay = (date) => {
    if (!date) return [];
    return events.filter(
      (e) =>
        e.date.getFullYear() === date.getFullYear() &&
        e.date.getMonth() === date.getMonth() &&
        e.date.getDate() === date.getDate()
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Master Schedule & Calendar</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Unified view of property tours, client follow-ups, contract appointments, and tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setView('month')}
              className={`px-3 py-1.5 rounded-lg ${view === 'month' ? 'bg-white dark:bg-slate-700 shadow-2xs' : 'text-slate-500'}`}
            >
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-3 py-1.5 rounded-lg ${view === 'week' ? 'bg-white dark:bg-slate-700 shadow-2xs' : 'text-slate-500'}`}
            >
              Week
            </button>
            <button
              onClick={() => setView('day')}
              className={`px-3 py-1.5 rounded-lg ${view === 'day' ? 'bg-white dark:bg-slate-700 shadow-2xs' : 'text-slate-500'}`}
            >
              Day
            </button>
          </div>
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>
      </div>

      {/* Month Navigation Banner */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={prevPeriod}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white px-2">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <button
            onClick={nextPeriod}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-bold rounded-lg hover:bg-slate-200"
        >
          Today
        </button>
      </div>

      {/* Calendar Grid View (Month) */}
      {view === 'month' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs">
          {/* Day Names */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-2">
            {daysArray.map((dayDate, idx) => {
              if (!dayDate) {
                return <div key={`empty-${idx}`} className="h-28 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl" />;
              }

              const dayEvents = getEventsForDay(dayDate);
              const isToday =
                new Date().toDateString() === dayDate.toDateString();

              return (
                <div
                  key={dayDate.toISOString()}
                  onClick={() => {
                    if (dayEvents.length > 0) setSelectedEvent(dayEvents[0]);
                  }}
                  className={`h-28 p-2 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                    isToday
                      ? 'border-primary-500 bg-primary-50/20 dark:bg-primary-950/20'
                      : 'border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span
                      className={`text-xs font-bold ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {dayDate.getDate()}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {dayEvents.length} evt
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 overflow-y-auto max-h-16">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(ev);
                        }}
                        className={`text-[10px] p-1 rounded-md font-semibold truncate ${
                          ev.type === 'visit'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'
                            : ev.type === 'followUp'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300'
                        }`}
                      >
                        {ev.time} {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[9px] text-slate-400 block text-center">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week / Day View List */}
      {(view === 'week' || view === 'day') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Agenda Timeline</h3>
          <div className="space-y-3">
            {events.slice(0, 8).map((ev) => (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-600 font-bold text-xs uppercase">
                    {ev.type}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{ev.title}</h5>
                    <p className="text-[11px] text-slate-500">{ev.subtitle}</p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold text-primary-600">{formatDate(ev.date)}</span>
                  <p className="text-[10px] text-slate-400">{ev.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Event Detail Modal */}
      {selectedEvent && (
        <Modal
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
          title="Appointment Details"
          subtitle={`Event Type: ${selectedEvent.type.toUpperCase()}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px]">Title</span>
              <p className="font-bold text-slate-900 dark:text-white text-sm">{selectedEvent.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px]">Date</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(selectedEvent.date)}</p>
              </div>
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px]">Time</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedEvent.time}</p>
              </div>
            </div>
            {selectedEvent.details && (
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px]">Notes</span>
                <p className="text-slate-600 dark:text-slate-300 p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  {selectedEvent.details}
                </p>
              </div>
            )}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="siteVisit"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchCalendarEvents}
      />
    </div>
  );
};