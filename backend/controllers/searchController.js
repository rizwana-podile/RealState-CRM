const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Property = require('../models/Property');
const Deal = require('../models/Deal');
const User = require('../models/User');

const escapeRegex = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.globalSearch = async (req, res, next) => {
  try {
    const rawQ = typeof req.query?.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    if (rawQ.length < 2) {
      return res.status(200).json({ success: true, data: { leads: [], customers: [], properties: [], deals: [], agents: [] } });
    }
    const regex = new RegExp(escapeRegex(rawQ), 'i');
    const isAgent = req.user && req.user.role === 'AGENT';
    const leadQuery = { $or: [{ name: regex }, { phone: regex }, { email: regex }] };
    const customerQuery = { $or: [{ name: regex }, { phone: regex }, { email: regex }] };
    const dealQuery = { title: regex };
    if (isAgent) {
      leadQuery.assignedAgent = req.user._id;
      customerQuery.assignedAgent = req.user._id;
      dealQuery.agent = req.user._id;
    }

    const [leads, customers, properties, deals, agents] = await Promise.all([
      Lead.find(leadQuery).limit(5).select('name phone email status priority'),
      Customer.find(customerQuery).limit(5).select('name phone email status'),
      Property.find({ $or: [{ propertyName: regex }, { location: regex }, { city: regex }] }).limit(5).select('propertyName location city price status'),
      Deal.find(dealQuery).limit(5).select('title value stage priority'),
      User.find({ role: 'AGENT', $or: [{ name: regex }, { email: regex }] }).limit(5).select('name email phone role'),
    ]);

    res.status(200).json({ success: true, data: { leads, customers, properties, deals, agents } });
  } catch (error) {
    next(error);
  }
};
