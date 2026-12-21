const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const SiteVisit = require('../models/SiteVisit');
const FollowUp = require('../models/FollowUp');
const Payment = require('../models/Payment');
const Communication = require('../models/Communication');
const Document = require('../models/Document');

// @desc    Get customers with filtering, search, pagination
// @route   GET /api/customers
// @access  Private
exports.getCustomers = async (req, res, next) => {
  try {
    const {
      search,
      status,
      assignedAgent,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    if (req.user.role === 'AGENT') {
      query.assignedAgent = req.user._id;
    } else if (assignedAgent) {
      query.assignedAgent = assignedAgent;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { phone: { $regex: safe, $options: 'i' } },
        { address: { $regex: safe, $options: 'i' } },
        { occupation: { $regex: safe, $options: 'i' } },
      ];
    }

    const ALLOWED_SORT = ['createdAt', 'name', 'status', 'budget'];
    const safeSortBy = ALLOWED_SORT.includes(sortBy) ? sortBy : 'createdAt';
    const sortOptions = { [safeSortBy]: sortOrder === 'asc' ? 1 : -1 };

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);
    const safePage = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
    const safeLimit = Number.isInteger(parsedLimit) && parsedLimit >= 1 ? Math.min(parsedLimit, 100) : 20;
    const skip = (safePage - 1) * safeLimit;
    const total = await Customer.countDocuments(query);

    const customers = await Customer.find(query)
      .populate('assignedAgent', 'name email phone avatar')
      .populate('interestedProperties', 'propertyName propertyType price location')
      .sort(sortOptions)
      .skip(skip)
      .limit(safeLimit);

    res.status(200).json({
      success: true,
      count: customers.length,
      total,
      totalPages: Math.ceil(total / safeLimit),
      currentPage: safePage,
      data: customers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single customer profile with full cross-module relationships
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('assignedAgent', 'name email phone avatar')
      .populate('interestedProperties')
      .populate('convertedFromLead');

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Fetch related cross-module records concurrently
    const [deals, siteVisits, followUps, payments, communications, documents] = await Promise.all([
      Deal.find({ customer: customer._id }).populate('property', 'propertyName price location'),
      SiteVisit.find({ customer: customer._id }).populate('property', 'propertyName location').populate('agent', 'name'),
      FollowUp.find({ customer: customer._id }).populate('agent', 'name'),
      Payment.find({ customer: customer._id }).populate('deal', 'title value'),
      Communication.find({ customer: customer._id }).populate('agent', 'name'),
      Document.find({ customer: customer._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        ...customer.toObject(),
        deals,
        siteVisits,
        followUps,
        payments,
        communications,
        documents,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private
exports.createCustomer = async (req, res, next) => {
  try {
    const customerData = { ...req.body };
    if (!customerData.assignedAgent && req.user.role === 'AGENT') {
      customerData.assignedAgent = req.user._id;
    }

    customerData.timeline = [
      {
        action: 'Customer Created',
        description: `Profile created directly by ${req.user.name}`,
        date: new Date(),
        by: req.user.name,
      },
    ];

    const customer = await Customer.create(customerData);
    const populated = await Customer.findById(customer._id)
      .populate('assignedAgent', 'name email avatar')
      .populate('interestedProperties');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const allowed = ['name', 'email', 'phone', 'alternatePhone', 'address', 'city', 'occupation', 'budget', 'status', 'source', 'interestedProperties', 'preferences', 'assignedAgent'];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key) && req.body[key] !== undefined) {
        customer[key] = req.body[key];
      }
    }
    await customer.save();

    const updated = await Customer.findById(customer._id)
      .populate('assignedAgent', 'name email avatar')
      .populate('interestedProperties');

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Admin/Manager)
exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    await Customer.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to customer
// @route   POST /api/customers/:id/notes
// @access  Private
exports.addNote = async (req, res, next) => {
  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!content) {
      return res.status(400).json({ success: false, message: 'Note content is required' });
    }
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    customer.notes.push({
      content,
      author: req.user._id,
      authorName: req.user.name,
      createdAt: new Date(),
    });

    customer.timeline.push({
      action: 'Note Added',
      description: content.length > 50 ? content.substring(0, 47) + '...' : content,
      date: new Date(),
      by: req.user.name,
    });

    await customer.save();
    res.status(200).json({ success: true, data: customer.notes });
  } catch (error) {
    next(error);
  }
};