const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { canAccessAgentScopedRecord } = require('../middleware/ownership');

// @desc    Get all leads with filtering, search, pagination, & role scoping
// @route   GET /api/leads
// @access  Private
exports.getLeads = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      source,
      assignedAgent,
      propertyType,
      minBudget,
      maxBudget,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    // Role scoping: Agent only sees assigned leads unless specifically requested by admin/manager
    if (req.user.role === 'AGENT') {
      query.assignedAgent = req.user._id;
    } else if (assignedAgent) {
      query.assignedAgent = assignedAgent;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    if (source && source !== 'All') {
      query.source = source;
    }

    if (propertyType && propertyType !== 'All') {
      query.propertyType = propertyType;
    }

    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { preferredLocation: { $regex: search, $options: 'i' } },
        { requirement: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Lead.countDocuments(query);

    const leads = await Lead.find(query)
      .populate('assignedAgent', 'name email phone avatar')
      .populate('interestedProperties', 'propertyName propertyType price location')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: leads.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: leads,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single lead details
// @route   GET /api/leads/:id
// @access  Private
exports.getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedAgent', 'name email phone avatar')
      .populate('interestedProperties')
      .populate('convertedCustomer');

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (!canAccessAgentScopedRecord(req.user, lead.assignedAgent)) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this lead' });
    }

    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a lead
// @route   POST /api/leads
// @access  Private
exports.createLead = async (req, res, next) => {
  try {
    const leadData = { ...req.body };

    // Default assigned agent to creator if agent
    if (!leadData.assignedAgent && req.user.role === 'AGENT') {
      leadData.assignedAgent = req.user._id;
    }

    leadData.timeline = [
      {
        action: 'Lead Created',
        description: `Lead created via ${leadData.source || 'Direct'}`,
        date: new Date(),
        by: req.user.name,
      },
    ];

    const lead = await Lead.create(leadData);

    // Notify assigned agent if assigned to someone else
    if (lead.assignedAgent && lead.assignedAgent.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: lead.assignedAgent,
        title: 'New Lead Assigned',
        message: `${lead.name} has been assigned to you. Budget: ₹${lead.budget ? (lead.budget/100000).toFixed(1) + ' Lakhs' : 'N/A'}`,
        type: 'lead',
        link: `/leads/${lead._id}`,
      });
    }

    const populatedLead = await Lead.findById(lead._id).populate('assignedAgent', 'name email avatar');

    res.status(201).json({ success: true, data: populatedLead });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a lead
// @route   PUT /api/leads/:id
// @access  Private
exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (!canAccessAgentScopedRecord(req.user, lead.assignedAgent)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this lead' });
    }

    const oldStatus = lead.status;
    const oldAgent = lead.assignedAgent ? lead.assignedAgent.toString() : null;

    Object.assign(lead, req.body);

    // Track status changes in timeline
    if (req.body.status && req.body.status !== oldStatus) {
      lead.timeline.push({
        action: 'Status Changed',
        description: `Status changed from ${oldStatus} to ${req.body.status}`,
        date: new Date(),
        by: req.user.name,
      });
    }

    // Track agent reassignment
    if (req.body.assignedAgent && req.body.assignedAgent !== oldAgent) {
      const newAgent = await User.findById(req.body.assignedAgent);
      lead.timeline.push({
        action: 'Lead Reassigned',
        description: `Assigned to ${newAgent ? newAgent.name : 'Agent'}`,
        date: new Date(),
        by: req.user.name,
      });

      if (newAgent) {
        await Notification.create({
          user: newAgent._id,
          title: 'Lead Reassigned To You',
          message: `${lead.name} has been assigned to you by ${req.user.name}`,
          type: 'lead',
          link: `/leads/${lead._id}`,
        });
      }
    }

    await lead.save();

    const updated = await Lead.findById(lead._id)
      .populate('assignedAgent', 'name email avatar')
      .populate('interestedProperties');

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Private (Admin / Manager)
exports.deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (!canAccessAgentScopedRecord(req.user, lead.assignedAgent)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this lead' });
    }

    await Lead.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to lead
// @route   POST /api/leads/:id/notes
// @access  Private
exports.addNote = async (req, res, next) => {
  try {
    const { content } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (!canAccessAgentScopedRecord(req.user, lead.assignedAgent)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this lead' });
    }

    lead.notes.push({
      content,
      author: req.user._id,
      authorName: req.user.name,
      createdAt: new Date(),
    });

    lead.timeline.push({
      action: 'Note Added',
      description: content.length > 50 ? content.substring(0, 47) + '...' : content,
      date: new Date(),
      by: req.user.name,
    });

    await lead.save();
    res.status(200).json({ success: true, data: lead.notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Convert Lead to Customer
// @route   POST /api/leads/:id/convert
// @access  Private
exports.convertToCustomer = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (!canAccessAgentScopedRecord(req.user, lead.assignedAgent)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this lead' });
    }

    if (lead.status === 'Converted' && lead.convertedCustomer) {
      return res.status(400).json({
        success: false,
        message: 'This lead has already been converted to a customer.',
      });
    }

    // Create new customer with all retained lead attributes
    const customer = await Customer.create({
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone,
      address: req.body.address || lead.location || '',
      occupation: req.body.occupation || 'Business / Professional',
      budget: lead.budget || 0,
      propertyPreferences: lead.propertyType ? [lead.propertyType] : [],
      preferredLocations: lead.preferredLocation ? [lead.preferredLocation] : [],
      assignedAgent: lead.assignedAgent || req.user._id,
      status: 'Lead Converted',
      convertedFromLead: lead._id,
      interestedProperties: lead.interestedProperties || [],
      notes: lead.notes.map((n) => ({
        content: n.content,
        author: n.author,
        authorName: n.authorName,
        createdAt: n.createdAt,
      })),
      timeline: [
        ...lead.timeline,
        {
          action: 'Converted from Lead',
          description: `Converted from Lead by ${req.user.name}`,
          date: new Date(),
          by: req.user.name,
        },
      ],
    });

    // Update lead status and link
    lead.status = 'Converted';
    lead.convertedCustomer = customer._id;
    lead.timeline.push({
      action: 'Converted to Customer',
      description: `Converted into Customer profile (${customer.name})`,
      date: new Date(),
      by: req.user.name,
    });
    await lead.save();

    // Create notification
    if (lead.assignedAgent) {
      await Notification.create({
        user: lead.assignedAgent,
        title: 'Lead Converted!',
        message: `Lead ${lead.name} has been successfully converted into an active customer.`,
        type: 'lead',
        link: `/customers/${customer._id}`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Lead converted into Customer successfully.',
      customer,
      lead,
    });
  } catch (error) {
    next(error);
  }
};