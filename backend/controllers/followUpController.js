const FollowUp = require('../models/FollowUp');
const Customer = require('../models/Customer');
const Lead = require('../models/Lead');
const Notification = require('../models/Notification');

// @desc    Get all follow-ups with filtering
// @route   GET /api/follow-ups
// @access  Private
exports.getFollowUps = async (req, res, next) => {
  try {
    const { status, type, agent, date } = req.query;
    const query = {};

    if (req.user.role === 'AGENT') {
      query.agent = req.user._id;
    } else if (agent) {
      query.agent = agent;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (type && type !== 'All') {
      query.type = type;
    }

    if (date) {
      const d = new Date(date);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid date filter' });
      }
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const followUps = await FollowUp.find(query)
      .populate('lead', 'name email phone')
      .populate('customer', 'name email phone')
      .populate('agent', 'name email avatar')
      .sort({ date: 1 });

    res.status(200).json({ success: true, count: followUps.length, data: followUps });
  } catch (error) {
    next(error);
  }
};

// @desc    Create follow-up
// @route   POST /api/follow-ups
// @access  Private
exports.createFollowUp = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.agent) {
      data.agent = req.user._id;
    }

    const followUp = await FollowUp.create(data);

    // Update next follow-up date on lead if present
    if (data.lead) {
      await Lead.findByIdAndUpdate(data.lead, { nextFollowUp: data.date });
    }

    // Notify agent if assigned to another user
    if (data.agent && data.agent.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: data.agent,
        title: 'New Follow-up Assigned',
        message: `Follow-up (${data.type}) scheduled on ${new Date(data.date).toLocaleDateString()}`,
        type: 'follow_up',
        link: '/activities/follow-ups',
      });
    }

    const populated = await FollowUp.findById(followUp._id)
      .populate('lead', 'name phone')
      .populate('customer', 'name phone')
      .populate('agent', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update follow-up
// @route   PUT /api/follow-ups/:id
// @access  Private
exports.updateFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    const allowed = ['type', 'date', 'time', 'status', 'notes', 'outcome', 'nextAction', 'agent'];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key) && req.body[key] !== undefined) {
        followUp[key] = req.body[key];
      }
    }
    await followUp.save();

    res.status(200).json({ success: true, data: followUp });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete follow-up
// @route   DELETE /api/follow-ups/:id
// @access  Private
exports.deleteFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    await FollowUp.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Follow-up deleted successfully' });
  } catch (error) {
    next(error);
  }
};