import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

export const QuickAddModal = ({ isOpen, onClose, initialType = 'lead', onSuccess }) => {
  const [type, setType] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const { addToast } = useNotifications();
  const { user } = useAuth();

  // Related dropdown options
  const [agents, setAgents] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [deals, setDeals] = useState([]);

  // Form states
  const [formData, setFormData] = useState({});

  useEffect(() => {
    setType(initialType);
    setFormData({});
  }, [initialType, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const fetchOptions = async () => {
      try {
        const [aRes, cRes, pRes, dRes] = await Promise.all([
          api.get('/users?role=AGENT'),
          api.get('/customers?limit=100'),
          api.get('/properties?limit=100'),
          api.get('/deals?limit=100'),
        ]);
        if (aRes.data.success) setAgents(aRes.data.data);
        if (cRes.data.success) setCustomers(cRes.data.data);
        if (pRes.data.success) setProperties(pRes.data.data);
        if (dRes.data.success) setDeals(dRes.data.data);
      } catch (e) {
        // ignore
      }
    };
    fetchOptions();
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let endpoint = '';
      let payload = { ...formData };

      if (type === 'lead') {
        endpoint = '/leads';
        if (!payload.source) payload.source = 'Direct';
        if (!payload.priority) payload.priority = 'Medium';
      } else if (type === 'customer') {
        endpoint = '/customers';
      } else if (type === 'property') {
        endpoint = '/properties';
        if (!payload.listingType) payload.listingType = 'Sale';
        if (!payload.propertyType) payload.propertyType = 'Apartment';
        if (!payload.furnishing) payload.furnishing = 'Semi-Furnished';
      } else if (type === 'deal') {
        endpoint = '/deals';
        if (!payload.stage) payload.stage = 'New Opportunity';
        if (!payload.priority) payload.priority = 'Medium';
      } else if (type === 'siteVisit') {
        endpoint = '/site-visits';
        if (!payload.time) payload.time = '10:00 AM';
      } else if (type === 'followUp') {
        endpoint = '/follow-ups';
        if (!payload.type) payload.type = 'Call';
        if (!payload.priority) payload.priority = 'Medium';
      } else if (type === 'task') {
        endpoint = '/tasks';
        if (!payload.priority) payload.priority = 'Medium';
      } else if (type === 'payment') {
        endpoint = '/payments';
        if (!payload.paymentMethod) payload.paymentMethod = 'Bank Transfer';
        if (!payload.status) payload.status = 'Paid';
      }

      const res = await api.post(endpoint, payload);
      if (res.data.success) {
        addToast(`${type.toUpperCase()} successfully created!`, 'success');
        if (onSuccess) onSuccess(res.data.data);
        onClose();
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to save record. Please check inputs.';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const types = [
    { id: 'lead', label: 'Lead' },
    { id: 'customer', label: 'Customer' },
    { id: 'property', label: 'Property' },
    { id: 'deal', label: 'Deal' },
    { id: 'siteVisit', label: 'Site Visit' },
    { id: 'followUp', label: 'Follow-up' },
    { id: 'task', label: 'Task' },
    { id: 'payment', label: 'Payment' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Add Record"
      subtitle="Rapid entry into the EstateFlow CRM engine"
      maxWidth="max-w-2xl"
    >
      {/* Type Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
        {types.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setType(t.id);
              setFormData({});
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              type === t.id
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            +{t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* LEAD FORM */}
        {type === 'lead' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lead Name *</label>
              <input required name="name" onChange={handleChange} className="input-box" placeholder="e.g. Anand Mahindra" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
              <input required name="phone" onChange={handleChange} className="input-box" placeholder="e.g. +91 98490 11223" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input type="email" name="email" onChange={handleChange} className="input-box" placeholder="anand@mahindra.com" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">City / Location</label>
              <input name="location" onChange={handleChange} className="input-box" placeholder="e.g. Hyderabad, Gachibowli" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Budget (INR)</label>
              <input type="number" name="budget" onChange={handleChange} className="input-box" placeholder="e.g. 15000000" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lead Source</label>
              <select name="source" onChange={handleChange} className="input-box">
                <option value="Website">Website</option>
                <option value="MagicBricks">MagicBricks</option>
                <option value="99acres">99acres</option>
                <option value="Social Media">Social Media</option>
                <option value="Referral">Referral</option>
                <option value="Direct">Direct</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Assign Agent</label>
              <select name="assignedAgent" onChange={handleChange} className="input-box">
                <option value="">Select Agent...</option>
                {agents.map((a) => (
                  <option key={a._id} value={a._id}>{a.name} ({a.location})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select name="priority" onChange={handleChange} className="input-box">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Requirement Notes</label>
              <textarea name="requirement" rows={2} onChange={handleChange} className="input-box" placeholder="3 BHK flat requirement with clubhouse near Hitec City..." />
            </div>
          </div>
        )}

        {/* CUSTOMER FORM */}
        {type === 'customer' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer Full Name *</label>
              <input required name="name" onChange={handleChange} className="input-box" placeholder="e.g. Dr. Raghavendra Rao" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
              <input required name="phone" onChange={handleChange} className="input-box" placeholder="+91 98490 55667" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input type="email" name="email" onChange={handleChange} className="input-box" placeholder="dr.rao@gmail.com" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Occupation</label>
              <input name="occupation" onChange={handleChange} className="input-box" placeholder="Surgeon / Tech VP / Director" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Residential Address</label>
              <input name="address" onChange={handleChange} className="input-box" placeholder="Plot 102, Road 45, Jubilee Hills, Hyderabad" />
            </div>
          </div>
        )}

        {/* PROPERTY FORM */}
        {type === 'property' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Property Name *</label>
              <input required name="propertyName" onChange={handleChange} className="input-box" placeholder="e.g. Aparna CyberHeights Luxury 3BHK" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Property Type</label>
              <select name="propertyType" onChange={handleChange} className="input-box">
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Independent House">Independent House</option>
                <option value="Plot">Plot</option>
                <option value="Commercial">Commercial</option>
                <option value="Office">Office</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Listing Type</label>
              <select name="listingType" onChange={handleChange} className="input-box">
                <option value="Sale">For Sale</option>
                <option value="Rent">For Rent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Price (INR) *</label>
              <input required type="number" name="price" onChange={handleChange} className="input-box" placeholder="e.g. 17500000" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">City *</label>
              <input required name="city" onChange={handleChange} className="input-box" placeholder="e.g. Hyderabad" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Locality / Area *</label>
              <input required name="location" onChange={handleChange} className="input-box" placeholder="Gachibowli, Financial Dist" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Square Feet *</label>
              <input required type="number" name="squareFeet" onChange={handleChange} className="input-box" placeholder="2150" />
            </div>
          </div>
        )}

        {/* DEAL FORM */}
        {type === 'deal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Deal Title *</label>
              <input required name="title" onChange={handleChange} className="input-box" placeholder="e.g. Aparna 3BHK Sale - Dr. Kulkarni" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer *</label>
              <select required name="customer" onChange={handleChange} className="input-box">
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Property *</label>
              <select required name="property" onChange={handleChange} className="input-box">
                <option value="">Select Property...</option>
                {properties.map((p) => (
                  <option key={p._id} value={p._id}>{p.propertyName} ({p.city})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Deal Value (INR) *</label>
              <input required type="number" name="value" onChange={handleChange} className="input-box" placeholder="e.g. 16500000" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Initial Stage</label>
              <select name="stage" onChange={handleChange} className="input-box">
                <option value="New Opportunity">New Opportunity</option>
                <option value="Qualified">Qualified</option>
                <option value="Property Shortlisted">Property Shortlisted</option>
                <option value="Site Visit">Site Visit</option>
                <option value="Negotiation">Negotiation</option>
              </select>
            </div>
          </div>
        )}

        {/* SITE VISIT FORM */}
        {type === 'siteVisit' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer *</label>
              <select required name="customer" onChange={handleChange} className="input-box">
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Property *</label>
              <select required name="property" onChange={handleChange} className="input-box">
                <option value="">Select Property...</option>
                {properties.map((p) => (
                  <option key={p._id} value={p._id}>{p.propertyName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date *</label>
              <input required type="date" name="date" onChange={handleChange} className="input-box" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Time</label>
              <input name="time" onChange={handleChange} className="input-box" defaultValue="11:00 AM" />
            </div>
          </div>
        )}

        {/* FOLLOW UP FORM */}
        {type === 'followUp' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer *</label>
              <select required name="customer" onChange={handleChange} className="input-box">
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Type</label>
              <select name="type" onChange={handleChange} className="input-box">
                <option value="Call">Call</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
                <option value="Meeting">Meeting</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date *</label>
              <input required type="date" name="date" onChange={handleChange} className="input-box" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select name="priority" onChange={handleChange} className="input-box">
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes</label>
              <textarea name="notes" rows={2} onChange={handleChange} className="input-box" placeholder="Follow up regarding loan pre-approval..." />
            </div>
          </div>
        )}

        {/* TASK FORM */}
        {type === 'task' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Task Title *</label>
              <input required name="title" onChange={handleChange} className="input-box" placeholder="e.g. Draft sale deed agreement" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Due Date *</label>
              <input required type="date" name="dueDate" onChange={handleChange} className="input-box" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select name="priority" onChange={handleChange} className="input-box">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>
        )}

        {/* PAYMENT FORM */}
        {type === 'payment' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Associated Deal *</label>
              <select required name="deal" onChange={(e) => {
                const sel = deals.find(d => d._id === e.target.value);
                setFormData(prev => ({
                  ...prev,
                  deal: e.target.value,
                  customer: sel?.customer?._id || sel?.customer,
                  property: sel?.property?._id || sel?.property,
                }));
              }} className="input-box">
                <option value="">Select Deal...</option>
                {deals.map((d) => (
                  <option key={d._id} value={d._id}>{d.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Amount (INR) *</label>
              <input required type="number" name="amount" onChange={handleChange} className="input-box" placeholder="e.g. 500000" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Method</label>
              <select name="paymentMethod" onChange={handleChange} className="input-box">
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI</option>
                <option value="Cheque">Cheque</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Status</label>
              <select name="status" onChange={handleChange} className="input-box">
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            {loading ? 'Saving...' : `Save ${types.find(t => t.id === type)?.label}`}
          </button>
        </div>
      </form>
    </Modal>
  );
};