import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Bed,
  Bath,
  Maximize,
  CheckCircle,
  Building,
  User,
  Plus,
  Calendar,
  Handshake,
  Share2,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { QuickAddModal } from '../../components/modals/QuickAddModal';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const PropertyDetailPage = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quickModal, setQuickModal] = useState({ open: false, type: 'deal' });

  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const fetchProperty = async () => {
    try {
      const res = await api.get(`/properties/${id}`);
      if (res.data.success) {
        setProperty(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.patch(`/properties/${id}/status`, { status: newStatus });
      if (res.data.success) {
        setProperty((prev) => ({ ...prev, status: newStatus }));
        addToast(`Property marked as ${newStatus}`, 'success');
      }
    } catch (err) {
      addToast('Status update failed', 'error');
    }
  };

  if (loading) return <SkeletonLoader type="cards" count={3} />;
  if (!property) return <p className="text-center py-10 text-slate-500">Property not found.</p>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/properties')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{property.propertyName}</h1>
              <Badge status={property.status}>{property.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {property.location}, {property.city}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={property.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="input-box w-auto py-1.5 text-xs font-bold"
          >
            <option value="Available">Available</option>
            <option value="Under Negotiation">Under Negotiation</option>
            <option value="Reserved">Reserved</option>
            <option value="Sold">Sold</option>
            <option value="Rented">Rented</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            onClick={() => setQuickModal({ open: true, type: 'deal' })}
            className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
          >
            <Handshake className="w-3.5 h-3.5" /> Create Deal
          </button>
          <button
            onClick={() => setQuickModal({ open: true, type: 'siteVisit' })}
            className="px-3.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold"
          >
            + Schedule Visit
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="space-y-3">
        <div className="h-80 md:h-96 w-full rounded-3xl overflow-hidden bg-slate-900 relative">
          <img
            src={property.images?.[activeImage] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'}
            alt={property.propertyName}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 px-4 py-2 rounded-2xl bg-slate-950/80 backdrop-blur-md text-white">
            <span className="text-xs uppercase font-semibold text-slate-300">Listing Price</span>
            <p className="text-xl font-extrabold text-emerald-400">{formatINR(property.price)}</p>
          </div>
        </div>

        {property.images?.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {property.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt=""
                onClick={() => setActiveImage(i)}
                className={`w-24 h-16 rounded-xl object-cover cursor-pointer transition-all ${
                  activeImage === i ? 'ring-2 ring-primary-600 scale-105' : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Specifications & Amenities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Specs Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Type</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{property.propertyType}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Bedrooms</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{property.bedrooms || '—'} BHK</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Square Feet</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{property.squareFeet} sq.ft</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Furnishing</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{property.furnishing}</p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Property Overview & Description</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {property.description}
            </p>
          </div>

          {/* Amenities Chips */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Features & Lifestyle Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {(property.amenities || []).map((am, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  {am}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Owner & Agent Details */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Owner Information</h3>
            <div className="text-xs space-y-2">
              <p className="font-bold text-slate-900 dark:text-white text-sm">{property.owner?.name || 'Owner unassigned'}</p>
              <p className="text-slate-500">{property.owner?.phone}</p>
              <p className="text-slate-500 truncate">{property.owner?.email}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Assigned Agent</span>
              <p className="text-xs font-bold text-primary-600">{property.assignedAgent?.name || 'Unassigned'}</p>
            </div>
          </div>

          {/* Related Properties */}
          {property.relatedProperties?.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Similar Listings</h3>
              <div className="space-y-2.5">
                {property.relatedProperties.map((rel) => (
                  <div
                    key={rel._id}
                    onClick={() => navigate(`/properties/${rel._id}`)}
                    className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer flex justify-between items-center text-xs"
                  >
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white truncate max-w-[150px]">{rel.propertyName}</h5>
                      <span className="text-[10px] text-slate-400">{rel.city}</span>
                    </div>
                    <span className="font-extrabold text-primary-600">{formatINR(rel.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <QuickAddModal
        isOpen={quickModal.open}
        initialType={quickModal.type}
        onClose={() => setQuickModal({ open: false, type: 'deal' })}
        onSuccess={fetchProperty}
      />
    </div>
  );
};