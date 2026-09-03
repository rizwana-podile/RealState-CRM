import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Search,
  Plus,
  Grid,
  List,
  Bed,
  Bath,
  Maximize,
  MapPin,
  Tag,
  Trash2,
  Calendar,
  Handshake,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';

export const PropertiesPage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [listingFilter, setListingFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOption, setSortOption] = useState('newest');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [quickDealModal, setQuickDealModal] = useState({ open: false, propertyId: null });

  const { addToast } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      let q = `/properties?limit=50&sortBy=${sortOption}`;
      if (search) q += `&search=${encodeURIComponent(search)}`;
      if (cityFilter !== 'All') q += `&city=${encodeURIComponent(cityFilter)}`;
      if (typeFilter !== 'All') q += `&propertyType=${encodeURIComponent(typeFilter)}`;
      if (listingFilter !== 'All') q += `&listingType=${encodeURIComponent(listingFilter)}`;
      if (statusFilter !== 'All') q += `&status=${encodeURIComponent(statusFilter)}`;

      const res = await api.get(q);
      if (res.data.success) {
        setProperties(res.data.data);
      }
    } catch (err) {
      addToast('Failed to load properties', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, cityFilter, typeFilter, listingFilter, statusFilter, sortOption, addToast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/properties/${deleteTarget._id}`);
      addToast('Property listing removed', 'success');
      fetchProperties();
    } catch (err) {
      addToast('Failed to delete property', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Property Portfolio & Inventory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse {properties.length} residential, commercial & luxury listings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-2xs' : 'text-slate-400'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-2xs' : 'text-slate-400'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          {['ADMIN', 'PROPERTY_MANAGER', 'MANAGER'].includes(user?.role) && (
            <button
              onClick={() => setAddModalOpen(true)}
              className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Property
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search properties by name, area, specs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-box pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">All Cities</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Pune">Pune</option>
            <option value="Chennai">Chennai</option>
            <option value="Vijayawada">Vijayawada</option>
            <option value="Guntur">Guntur</option>
          </select>

          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="Independent House">Independent House</option>
            <option value="Plot">Plot</option>
            <option value="Commercial">Commercial</option>
            <option value="Office">Office</option>
            <option value="Warehouse">Warehouse</option>
          </select>

          <select value={listingFilter} onChange={(e) => setListingFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">Sale & Rent</option>
            <option value="Sale">For Sale</option>
            <option value="Rent">For Rent</option>
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Under Negotiation">Under Negotiation</option>
            <option value="Reserved">Reserved</option>
            <option value="Sold">Sold</option>
            <option value="Rented">Rented</option>
          </select>

          <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} className="input-box w-auto text-xs py-2">
            <option value="newest">Sort: Newest Listed</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="oldest">Sort: Oldest</option>
          </select>
        </div>
      </div>

      {/* Content View */}
      {loading ? (
        <SkeletonLoader type="cards" count={6} />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties found"
          message="Adjust your filters or add a new real-estate listing to the catalogue."
          actionText="Add Property"
          onAction={() => setAddModalOpen(true)}
        />
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/properties/${p._id}`)}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-lg hover:border-primary-400 dark:hover:border-primary-600 transition-all cursor-pointer overflow-hidden flex flex-col group"
            >
              {/* Image with Badges */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={p.images?.[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'}
                  alt={p.propertyName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                    {p.propertyType}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-primary-600/90 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                    {p.listingType}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge status={p.status}>{p.status}</Badge>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors truncate">
                      {p.propertyName}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mb-3 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {p.location}, {p.city}
                  </p>

                  {/* Specs */}
                  <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 py-2.5 border-y border-slate-100 dark:border-slate-800">
                    {p.bedrooms > 0 && (
                      <span className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5 text-slate-400" /> {p.bedrooms} BHK
                      </span>
                    )}
                    {p.bathrooms > 0 && (
                      <span className="flex items-center gap-1">
                        <Bath className="w-3.5 h-3.5 text-slate-400" /> {p.bathrooms} Bath
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Maximize className="w-3.5 h-3.5 text-slate-400" /> {p.squareFeet} sq.ft
                    </span>
                  </div>
                </div>

                {/* Footer Price & Buttons */}
                <div className="mt-4 pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Pricing</span>
                    <p className="text-base font-extrabold text-primary-600">
                      {formatINR(p.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => navigate(`/properties/${p._id}`)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold"
                    >
                      Details
                    </button>
                    {['ADMIN', 'PROPERTY_MANAGER'].includes(user?.role) && (
                      <button
                        onClick={() => setDeleteTarget(p)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg"
                        title="Delete Property"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Property</th>
                  <th className="py-3.5 px-4 font-bold">Type & Listing</th>
                  <th className="py-3.5 px-4 font-bold">Location</th>
                  <th className="py-3.5 px-4 font-bold">Specs</th>
                  <th className="py-3.5 px-4 font-bold">Price</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {properties.map((p) => (
                  <tr
                    key={p._id}
                    onClick={() => navigate(`/properties/${p._id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-3">
                      <img
                        src={p.images?.[0]}
                        alt={p.propertyName}
                        className="w-10 h-10 rounded-xl object-cover shrink-0"
                      />
                      <span>{p.propertyName}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {p.propertyType} • {p.listingType}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {p.location}, {p.city}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {p.bedrooms ? `${p.bedrooms} BHK • ` : ''}{p.squareFeet} sq.ft
                    </td>
                    <td className="py-3 px-4 font-extrabold text-primary-600">
                      {formatINR(p.price)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={p.status}>{p.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigate(`/properties/${p._id}`)}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 font-bold rounded-lg text-primary-600"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <QuickAddModal
        isOpen={addModalOpen}
        initialType="property"
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchProperties}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Property Listing"
        message={`Remove "${deleteTarget?.propertyName}" from inventory?`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};