const SiteVisit = require('../models/SiteVisit');
const Property = require('../models/Property');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');

// @desc    Get all site visits with filters
// @route   GET /api/site-visits
// @access  Private
exports.getSiteVisits = async (req, res, next) => {
  try {
    const { status, agent, date } = req.query;
    const query = {};

    if (req.user.role === 'AGENT') {
      query.agent = req.user._id;
    } else if (agent) {
      query.agent = agent;
    }

    if (status && status !== 'All') {
      query.status = status;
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

    const visits = await SiteVisit.find(query)
      .populate('customer', 'name email phone')
      .populate('lead', 'name email phone')
      .populate('property', 'propertyName location city images price')
      .populate('agent', 'name email phone avatar')
      .sort({ date: 1 });

    res.status(200).json({ success: true, count: visits.length, data: visits });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single site visit
// @route   GET /api/site-visits/:id
// @access  Private
exports.getSiteVisitById = async (req, res, next) => {
  try {
    const visit = await SiteVisit.findById(req.params.id)
      .populate('customer')
      .populate('lead')
      .populate('property')
      .populate('agent', 'name email phone');

    if (!visit) {
      return res.status(404).json({ success: false, message: 'Site visit not found' });
    }

    res.status(200).json({ success: true, data: visit });
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule new site visit
// @route   POST /api/site-visits
// @access  Private
exports.createSiteVisit = async (req, res, next) => {
  try {
    const visitData = { ...req.body };
    if (!visitData.agent) {
      visitData.agent = req.user._id;
    }

    const visit = await SiteVisit.create(visitData);

    // If customer linked, add timeline event
    if (visitData.customer) {
      await Customer.findByIdAndUpdate(visitData.customer, {
        $push: {
          timeline: {
            action: 'Site Visit Scheduled',
            description: `Visit scheduled for property on ${new Date(visitData.date).toLocaleDateString()}`,
            by: req.user.name,
          },
        },
      });
    }

    // Notify agent if assigned to someone else
    if (visitData.agent && visitData.agent.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: visitData.agent,
        title: 'New Site Visit Scheduled',
        message: `You have a site visit scheduled on ${new Date(visitData.date).toLocaleDateString()} at ${visitData.time}`,
        type: 'site_visit',
        link: '/activities/site-visits',
      });
    }

    const populated = await SiteVisit.findById(visit._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName location')
      .populate('agent', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update site visit status / details
// @route   PUT /api/site-visits/:id
// @access  Private
exports.updateSiteVisit = async (req, res, next) => {
  try {
    const visit = await SiteVisit.findById(req.params.id);
    if (!visit) {
      return res.status(404).json({ success: false, message: 'Site visit not found' });
    }

    const allowed = ['date', 'time', 'status', 'feedback', 'notes', 'agent', 'property', 'outcome'];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key) && req.body[key] !== undefined) {
        visit[key] = req.body[key];
      }
    }
    await visit.save();

    const updated = await SiteVisit.findById(visit._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName location')
      .populate('agent', 'name');

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete site visit
// @route   DELETE /api/site-visits/:id
// @access  Private
exports.deleteSiteVisit = async (req, res, next) => {
  try {
    const visit = await SiteVisit.findById(req.params.id);
    if (!visit) {
      return res.status(404).json({ success: false, message: 'Site visit not found' });
    }

    await SiteVisit.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Site visit deleted successfully' });
  } catch (error) {
    next(error);
  }
};