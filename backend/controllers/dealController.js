const Deal = require('../models/Deal');
const Property = require('../models/Property');
const Customer = require('../models/Customer');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { isValidDealStage, validateAmount, filterAllowedKeys } = require('../utils/dealPaymentGuards');

const DEAL_UPDATABLE_FIELDS = ['title', 'value', 'priority', 'probability', 'expectedCloseDate', 'agent'];

// @desc    Get all deals with filtering, role scoping, & stage grouping
// @route   GET /api/deals
// @access  Private
exports.getDeals = async (req, res, next) => {
  try {
    const { stage, agent, priority, search } = req.query;
    const query = {};

    if (req.user.role === 'AGENT') {
      query.agent = req.user._id;
    } else if (agent) {
      query.agent = agent;
    }

    if (stage && stage !== 'All') {
      query.stage = stage;
    }

    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    if (search && typeof search === 'string') {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escapedSearch) {
        query.title = { $regex: escapedSearch, $options: 'i' };
      }
    }

    const deals = await Deal.find(query)
      .populate('customer', 'name email phone occupation')
      .populate('property', 'propertyName propertyType price location city images status')
      .populate('agent', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deals.length,
      data: deals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single deal by ID with payments & timeline
// @route   GET /api/deals/:id
// @access  Private
exports.getDealById = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('customer')
      .populate('property')
      .populate('agent', 'name email phone avatar');

    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    const payments = await Payment.find({ deal: deal._id }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...deal.toObject(),
        payments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new deal
// @route   POST /api/deals
// @access  Private
exports.createDeal = async (req, res, next) => {
  try {
    const { title, customer, property, agent, value, stage, priority, expectedCloseDate } = req.body;

    const valueCheck = validateAmount(value, { allowZero: true, label: 'Deal value' });
    if (!valueCheck.valid) {
      return res.status(400).json({ success: false, message: valueCheck.message });
    }

    const resolvedStage = stage || 'New Opportunity';
    if (!isValidDealStage(resolvedStage)) {
      return res.status(400).json({ success: false, message: `Invalid deal stage: ${resolvedStage}` });
    }

    const assignedAgent = agent || req.user._id;

    const deal = await Deal.create({
      title,
      customer,
      property,
      agent: assignedAgent,
      value: valueCheck.value,
      stage: resolvedStage,
      priority: priority || 'Medium',
      expectedCloseDate: expectedCloseDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      timeline: [
        {
          stage: resolvedStage,
          date: new Date(),
          notes: 'Deal opportunity created',
          by: req.user.name,
        },
      ],
    });

    // Update property status to 'Under Negotiation' if not already
    if (property) {
      await Property.findByIdAndUpdate(property, { status: 'Under Negotiation' });
    }

    // Notify agent
    if (assignedAgent && assignedAgent.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: assignedAgent,
        title: 'New Deal Assigned',
        message: `Deal "${title}" valued at ₹${(valueCheck.value / 100000).toFixed(1)} Lakhs has been assigned to you.`,
        type: 'deal',
        link: `/deals/${deal._id}`,
      });
    }

    const populated = await Deal.findById(deal._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName price')
      .populate('agent', 'name email');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update deal stage (Kanban Drag-and-Drop or Stage Change)
// @route   PATCH /api/deals/:id/stage
// @access  Private
exports.updateStage = async (req, res, next) => {
  try {
    const { stage, notes } = req.body;
    if (!isValidDealStage(stage)) {
      return res.status(400).json({ success: false, message: 'A valid deal stage is required' });
    }

    const deal = await Deal.findById(req.params.id).populate('property').populate('agent');

    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    const oldStage = deal.stage;
    deal.stage = stage;

    deal.timeline.push({
      stage,
      date: new Date(),
      notes: notes || `Moved stage from ${oldStage} to ${stage}`,
      by: req.user.name,
    });

    // Cross-module effects on transition into Closed Won / Closed Lost
    if (stage === 'Closed Won' && oldStage !== 'Closed Won') {
      deal.closingDate = new Date();
      if (deal.property) {
        const newPropStatus = deal.property.listingType === 'Rent' ? 'Rented' : 'Sold';
        await Property.findByIdAndUpdate(deal.property._id, { status: newPropStatus });
      }

      // Update agent metrics only on initial transition to Closed Won
      if (deal.agent) {
        await User.findByIdAndUpdate(deal.agent._id, {
          $inc: {
            'metrics.dealsClosed': 1,
            'metrics.revenueGenerated': deal.value,
          },
        });
      }
    } else if (stage === 'Closed Lost' && oldStage !== 'Closed Lost') {
      deal.closingDate = new Date();
      if (deal.property) {
        // Return property to Available if it was under negotiation
        await Property.findByIdAndUpdate(deal.property._id, { status: 'Available' });
      }
    }

    await deal.save();

    res.status(200).json({
      success: true,
      message: `Deal advanced to ${stage}`,
      data: deal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update deal details
// @route   PUT /api/deals/:id
// @access  Private
exports.updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    const updates = filterAllowedKeys(req.body, DEAL_UPDATABLE_FIELDS);
    if (updates.value !== undefined) {
      const valueCheck = validateAmount(updates.value, { allowZero: true, label: 'Deal value' });
      if (!valueCheck.valid) {
        return res.status(400).json({ success: false, message: valueCheck.message });
      }
      updates.value = valueCheck.value;
    }

    Object.assign(deal, updates);
    await deal.save();

    const updated = await Deal.findById(deal._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName price')
      .populate('agent', 'name email');

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete deal
// @route   DELETE /api/deals/:id
// @access  Private (Admin / Manager)
exports.deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    await Deal.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Deal removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to deal
// @route   POST /api/deals/:id/notes
// @access  Private
exports.addNote = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Note content is required' });
    }

    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    deal.notes.push({
      content: content.trim(),
      authorName: req.user.name,
      createdAt: new Date(),
    });

    await deal.save();
    res.status(200).json({ success: true, data: deal.notes });
  } catch (error) {
    next(error);
  }
};