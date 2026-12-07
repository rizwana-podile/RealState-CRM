const User = require('../models/User');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const SiteVisit = require('../models/SiteVisit');
const { pickAllowedFields } = require('../utils/pickFields');

const USER_UPDATABLE_FIELDS = ['name', 'phone', 'role', 'location', 'status', 'avatar'];

exports.getUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    const query = {};
    if (role && role !== 'All') query.role = role;
    if (status && status !== 'All') query.status = status;

    const users = await User.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get live metrics for this agent
    const [leads, deals, visits] = await Promise.all([
      Lead.find({ assignedAgent: user._id }),
      Deal.find({ agent: user._id }),
      SiteVisit.find({ agent: user._id }),
    ]);

    const wonDeals = deals.filter(d => d.stage === 'Closed Won');
    const revenue = wonDeals.reduce((s, d) => s + (d.value || 0), 0);
    const conversion = leads.length > 0 ? ((wonDeals.length / leads.length) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        ...user.toObject(),
        liveMetrics: {
          totalLeads: leads.length,
          activeDeals: deals.filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage)).length,
          wonDeals: wonDeals.length,
          visitsCount: visits.length,
          revenue,
          conversionRate: Number(conversion),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, location } = req.body;
    const requestedRole = role || 'AGENT';

    if (requestedRole === 'ADMIN' && req.user && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only ADMIN users can create ADMIN accounts' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password: password || 'Agent@123',
      phone: phone || '',
      role: requestedRole,
      location: location || 'Hyderabad',
    });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updates = pickAllowedFields(req.body, USER_UPDATABLE_FIELDS);
    if (updates.role === 'ADMIN' && req.user && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only ADMIN users can assign ADMIN role' });
    }

    Object.assign(user, updates);
    await user.save();

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Toggle status or delete
    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();

    res.status(200).json({ success: true, message: `User status changed to ${user.status}`, data: user });
  } catch (error) {
    next(error);
  }
};