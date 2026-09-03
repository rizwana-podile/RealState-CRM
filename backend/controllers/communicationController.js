const Communication = require('../models/Communication');

// @desc    Get communications
// @route   GET /api/communications
// @access  Private
exports.getCommunications = async (req, res, next) => {
  try {
    const { customer, lead, type } = req.query;
    const query = {};

    if (customer) query.customer = customer;
    if (lead) query.lead = lead;
    if (type && type !== 'All') query.type = type;

    const comms = await Communication.find(query)
      .populate('customer', 'name phone email')
      .populate('lead', 'name phone')
      .populate('agent', 'name email avatar')
      .sort({ date: -1 });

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
    const data = { ...req.body };
    if (!data.agent) {
      data.agent = req.user._id;
    }

    const comm = await Communication.create(data);
    const populated = await Communication.findById(comm._id)
      .populate('customer', 'name')
      .populate('agent', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};