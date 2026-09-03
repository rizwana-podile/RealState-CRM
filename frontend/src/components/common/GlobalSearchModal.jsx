import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building, User, Users, Handshake, ChevronRight, X } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/formatters';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        if (res.data.success) {
          setResults(res.data.data);
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (url) => {
    navigate(url);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            type="text"
            placeholder="Search leads, customers, properties, deals, agents... (e.g. Hyderabad, Aparna, Dr. Kulkarni)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {loading && (
            <p className="text-xs text-center text-slate-500 py-6">Searching CRM database...</p>
          )}

          {!loading && results && Object.values(results).every((arr) => arr.length === 0) && (
            <p className="text-xs text-center text-slate-500 py-6">No matching records found.</p>
          )}

          {/* Properties */}
          {results?.properties?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Building className="w-3.5 h-3.5" /> Properties ({results.properties.length})
              </p>
              <div className="space-y-1">
                {results.properties.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => handleSelect(`/properties/${p._id}`)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <div>
                      <h5 className="text-xs font-semibold text-slate-900 dark:text-white">{p.propertyName}</h5>
                      <span className="text-[11px] text-slate-500">{p.location}, {p.city}</span>
                    </div>
                    <span className="text-xs font-bold text-primary-600">{formatINR(p.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Leads */}
          {results?.leads?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Leads ({results.leads.length})
              </p>
              <div className="space-y-1">
                {results.leads.map((l) => (
                  <div
                    key={l._id}
                    onClick={() => handleSelect(`/leads/${l._id}`)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <div>
                      <h5 className="text-xs font-semibold text-slate-900 dark:text-white">{l.name}</h5>
                      <span className="text-[11px] text-slate-500">{l.phone} • Status: {l.status}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customers */}
          {results?.customers?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Customers ({results.customers.length})
              </p>
              <div className="space-y-1">
                {results.customers.map((c) => (
                  <div
                    key={c._id}
                    onClick={() => handleSelect(`/customers/${c._id}`)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <div>
                      <h5 className="text-xs font-semibold text-slate-900 dark:text-white">{c.name}</h5>
                      <span className="text-[11px] text-slate-500">{c.phone}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deals */}
          {results?.deals?.length > 0 && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Handshake className="w-3.5 h-3.5" /> Deals ({results.deals.length})
              </p>
              <div className="space-y-1">
                {results.deals.map((d) => (
                  <div
                    key={d._id}
                    onClick={() => handleSelect(`/deals/${d._id}`)}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <div>
                      <h5 className="text-xs font-semibold text-slate-900 dark:text-white">{d.title}</h5>
                      <span className="text-[11px] text-slate-500">Stage: {d.stage}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">{formatINR(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex justify-between">
          <span>Press ESC to exit</span>
          <span>EstateFlow Global Search</span>
        </div>
      </div>
    </div>
  );
};