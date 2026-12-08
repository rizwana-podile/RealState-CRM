const mongoose = require('mongoose');
const Communication = require('../models/Communication');

const ALLOWED_TYPES = new Set(['Call', 'Email', 'WhatsApp', 'Meeting']);

function buildCommunicationPayload(body = {}, userId) {
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  if (!subject) {
    return { error: 'Communication subject is required.' };
  }

  const type = body.type !== undefined ? String(body.type).trim() : 'Call';
  if (!ALLOWED_TYPES.has(type)) {
    return { error: `Invalid communication type. Allowed: ${Array.from(ALLOWED_TYPES).join(', ')}` };
  }

  const payload = {
    agent: userId,
    type,
    subject: subject.slice(0, 200),
    notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '',
    outcome: typeof body.outcome === 'string' && body.outcome.trim()
      ? body.outcome.trim().slice(0, 120)
      : 'Follow-up needed',
  };

  if (body.customer) {
    if (!mongoose.Types.ObjectId.isValid(body.customer)) {
      return { error: 'Invalid customer ID format.' };
    }
    payload.customer = body.customer;
  }
  if (body.lead) {
    if (!mongoose.Types.ObjectId.isValid(body.lead)) {
      return { error: 'Invalid lead ID format.' };
    }
    payload.lead = body.lead;
  }
  if (body.date !== undefined) {
    const parsed = new Date(body.date);
    if (Number.isNaN(parsed.getTime())) {
      return { error: 'Invalid communication date.' };
    }
    payload.date = parsed;
  }

  return { payload, error: null };
}

// @desc    Get communications
// @route   GET /api/communications
// @access  Private
exports.getCommunications = async (req, res, next) => {
  try {
    const { customer, lead, type } = req.query;
    const query = {};

    if (customer) {
      if (!mongoose.Types.ObjectId.isValid(customer)) {
        return res.status(400).json({ success: false, message: 'Invalid customer ID format.' });
      }
      query.customer = customer;
    }
    if (lead) {
      if (!mongoose.Types.ObjectId.isValid(lead)) {
        return res.status(400).json({ success: false, message: 'Invalid lead ID format.' });
      }
      query.lead = lead;
    }
    if (type && type !== 'All') {
      if (!ALLOWED_TYPES.has(String(type))) {
        return res.status(400).json({ success: false, message: 'Invalid communication type filter.' });
      }
      query.type = type;
    }

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 200) : 100;

    const comms = await Communication.find(query)
      .populate('customer', 'name phone email')
      .populate('lead', 'name phone')
      .populate('agent', 'name email avatar')
      .sort({ date: -1 })
      .limit(limit);

    res.status(200).json({ success: true, count: comms.length, data: comms });
  } catch (error) {
    next(error);
  }
};

// @desc    Log communication
// @route   POST /api/communications
// @access  Private
exports.createCommunication = async (req, res, next) => {
  try {
    const { payload, error } = buildCommunicationPayload(req.body, req.user && req.user._id);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const comm = await Communication.create(payload);
    const populated = await Communication.findById(comm._id)
      .populate('customer', 'name')
      .populate('agent', 'name');

    res.status(201).json({ success: true, data: populated || comm });
  } catch (error) {
    next(error);
  }
};

exports._helpers = { buildCommunicationPayload, ALLOWED_TYPES };