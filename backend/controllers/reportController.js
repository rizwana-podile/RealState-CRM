const Deal = require('../models/Deal');
const Lead = require('../models/Lead');
const Property = require('../models/Property');
const Payment = require('../models/Payment');
const User = require('../models/User');
const SiteVisit = require('../models/SiteVisit');

const getDateRange = (filter, customFrom, customTo) => {
  const now = new Date();
  let from = new Date(0); // Epoch
  let to = new Date();

  if (filter === 'Today') {
    from = new Date(now.setHours(0, 0, 0, 0));
  } else if (filter === 'Week') {
    from = new Date(now.setDate(now.getDate() - 7));
  } else if (filter === 'Month') {
    from = new Date(now.setMonth(now.getMonth() - 1));
  } else if (filter === 'Quarter') {
    from = new Date(now.setMonth(now.getMonth() - 3));
  } else if (filter === 'Year') {
    from = new Date(now.setFullYear(now.getFullYear() - 1));
  } else if (filter === 'Custom' && customFrom && customTo) {
    from = new Date(customFrom);
    to = new Date(customTo);
  }

  return { from, to };
};

// @desc    Get Sales Report
// @route   GET /api/reports/sales
exports.getSalesReport = async (req, res, next) => {
  try {
    const { dateFilter = 'Month', from, to } = req.query;
    const { from: startDate, to: endDate } = getDateRange(dateFilter, from, to);

    const deals = await Deal.find({ createdAt: { $gte: startDate, $lte: endDate } })
      .populate('customer', 'name')
      .populate('property', 'propertyName price location')
      .populate('agent', 'name');

    const totalDeals = deals.length;
    const closedWon = deals.filter(d => d.stage === 'Closed Won');
    const totalRevenue = closedWon.reduce((s, d) => s + (d.value || 0), 0);
    const avgDealValue = totalDeals > 0 ? Math.round(deals.reduce((s, d) => s + (d.value || 0), 0) / totalDeals) : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalDeals,
          closedWonCount: closedWon.length,
          totalRevenue,
          avgDealValue,
        },
        records: deals,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Lead Report
// @route   GET /api/reports/leads
exports.getLeadReport = async (req, res, next) => {
  try {
    const { dateFilter = 'Month', from, to } = req.query;
    const { from: startDate, to: endDate } = getDateRange(dateFilter, from, to);

    const leads = await Lead.find({ createdAt: { $gte: startDate, $lte: endDate } })
      .populate('assignedAgent', 'name');

    const totalLeads = leads.length;
    const qualified = leads.filter(l => l.status === 'Qualified').length;
    const converted = leads.filter(l => l.status === 'Converted').length;
    const lost = leads.filter(l => l.status === 'Lost').length;
    const conversionRate = totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalLeads,
          qualified,
          converted,
          lost,
          conversionRate: Number(conversionRate),
        },
        records: leads,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Agent Report
// @route   GET /api/reports/agents
exports.getAgentReport = async (req, res, next) => {
  try {
    const agents = await User.find({ role: 'AGENT' });
    const leads = await Lead.find();
    const visits = await SiteVisit.find();
    const deals = await Deal.find({ stage: 'Closed Won' });

    const records = agents.map(agent => {
      const agentLeads = leads.filter(l => l.assignedAgent && l.assignedAgent.toString() === agent._id.toString());
      const agentVisits = visits.filter(v => v.agent && v.agent.toString() === agent._id.toString());
      const agentDeals = deals.filter(d => d.agent && d.agent.toString() === agent._id.toString());
      const revenue = agentDeals.reduce((sum, d) => sum + (d.value || 0), 0);
      const conversionRate = agentLeads.length > 0 ? ((agentDeals.length / agentLeads.length) * 100).toFixed(1) : 0;

      return {
        _id: agent._id,
        name: agent.name,
        email: agent.email,
        leadsCount: agentLeads.length,
        visitsCount: agentVisits.length,
        dealsCount: agentDeals.length,
        revenue,
        conversionRate: Number(conversionRate),
      };
    });

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Property Report
// @route   GET /api/reports/properties
exports.getPropertyReport = async (req, res, next) => {
  try {
    const properties = await Property.find().populate('assignedAgent', 'name');

    const total = properties.length;
    const available = properties.filter(p => p.status === 'Available').length;
    const sold = properties.filter(p => p.status === 'Sold').length;
    const reserved = properties.filter(p => p.status === 'Reserved').length;
    const negotiation = properties.filter(p => p.status === 'Under Negotiation').length;
    const totalValuation = properties.reduce((s, p) => s + (p.price || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          total,
          available,
          sold,
          reserved,
          negotiation,
          totalValuation,
        },
        records: properties,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Finance Report
// @route   GET /api/reports/finance
exports.getFinanceReport = async (req, res, next) => {
  try {
    const { dateFilter = 'Month', from, to } = req.query;
    const { from: startDate, to: endDate } = getDateRange(dateFilter, from, to);

    const payments = await Payment.find({ date: { $gte: startDate, $lte: endDate } })
      .populate('customer', 'name')
      .populate('deal', 'title value')
      .populate('property', 'propertyName');

    const collected = payments.filter(p => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
    const pending = payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
    const failed = payments.filter(p => p.status === 'Failed').reduce((s, p) => s + p.amount, 0);
    const refunded = payments.filter(p => p.status === 'Refunded').reduce((s, p) => s + p.amount, 0);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          collected,
          pending,
          failed,
          refunded,
          transactionCount: payments.length,
        },
        records: payments,
      },
    });
  } catch (error) {
    next(error);
  }
};