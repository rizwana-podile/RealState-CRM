const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Property = require('../models/Property');
const Deal = require('../models/Deal');
const User = require('../models/User');
const { escapeRegex } = require('../utils/queryHelpers');

exports.globalSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      return res.status(200).json({ success: true, data: { leads: [], customers: [], properties: [], deals: [], agents: [] } });
    }

    const safePattern = escapeRegex(q);
    if (!safePattern) {
      return res.status(200).json({ success: true, data: { leads: [], customers: [], properties: [], deals: [], agents: [] } });
    }
    const regex = new RegExp(safePattern, 'i');

    const [leads, customers, properties, deals, agents] = await Promise.all([
      Lead.find({ $or: [{ name: regex }, { phone: regex }, { email: regex }] }).limit(5).select('name phone email status priority'),
      Customer.find({ $or: [{ name: regex }, { phone: regex }, { email: regex }] }).limit(5).select('name phone email status'),
      Property.find({ $or: [{ propertyName: regex }, { location: regex }, { city: regex }] }).limit(5).select('propertyName location city price status'),
      Deal.find({ title: regex }).limit(5).select('title value stage priority'),
      User.find({ role: 'AGENT', $or: [{ name: regex }, { email: regex }] }).limit(5).select('name email phone role'),
    ]);

    res.status(200).json({
      success: true,
      data: {
        leads,
        customers,
        properties,
        deals,
        agents,
      },
    });
  } catch (error) {
    next(error);
  }
};