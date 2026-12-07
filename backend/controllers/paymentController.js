const Payment = require('../models/Payment');
const Deal = require('../models/Deal');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');
const {
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  validateAmount,
  calculatePaidTotal,
  filterAllowedKeys,
} = require('../utils/dealPaymentGuards');

const PAYMENT_UPDATABLE_FIELDS = ['amount', 'paymentMethod', 'status', 'notes', 'date'];

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (Admin, Finance, Manager)
exports.getPayments = async (req, res, next) => {
  try {
    const { status, paymentMethod, deal, customer, fromDate, toDate } = req.query;
    const query = {};

    if (status && status !== 'All') query.status = status;
    if (paymentMethod && paymentMethod !== 'All') query.paymentMethod = paymentMethod;
    if (deal) query.deal = deal;
    if (customer) query.customer = customer;

    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) query.date.$gte = new Date(fromDate);
      if (toDate) query.date.$lte = new Date(toDate);
    }

    const payments = await Payment.find(query)
      .populate('customer', 'name phone email')
      .populate('property', 'propertyName location price')
      .populate('deal', 'title value stage paidAmount')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single payment receipt
// @route   GET /api/payments/:id
// @access  Private
exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('customer')
      .populate('property')
      .populate('deal')
      .populate('recordedBy', 'name email');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

// @desc    Record new payment & update Deal financial totals
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res, next) => {
  try {
    const { customer, property, deal, amount, paymentMethod, status, notes } = req.body;

    if (!customer || !deal) {
      return res.status(400).json({ success: false, message: 'Customer and deal are required' });
    }

    const amountCheck = validateAmount(amount, { allowZero: false, label: 'Payment amount' });
    if (!amountCheck.valid) {
      return res.status(400).json({ success: false, message: amountCheck.message });
    }

    const resolvedMethod = paymentMethod || 'Bank Transfer';
    if (!PAYMENT_METHODS.includes(resolvedMethod)) {
      return res.status(400).json({ success: false, message: `Invalid paymentMethod: ${resolvedMethod}` });
    }

    const resolvedStatus = status || 'Paid';
    if (!PAYMENT_STATUSES.includes(resolvedStatus)) {
      return res.status(400).json({ success: false, message: `Invalid payment status: ${resolvedStatus}` });
    }

    const dealRecord = await Deal.findById(deal);
    if (!dealRecord) {
      return res.status(404).json({ success: false, message: 'Associated deal not found' });
    }

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const transactionId = req.body.transactionId || `TXN-${Date.now()}-${randomSuffix}`;
    const receiptNumber = req.body.receiptNumber || `RCP-${Date.now().toString().slice(-6)}-${randomSuffix.toString().slice(-3)}`;

    const payment = await Payment.create({
      customer,
      property,
      deal,
      amount: amountCheck.value,
      paymentMethod: resolvedMethod,
      status: resolvedStatus,
      transactionId,
      receiptNumber,
      notes: notes || '',
      recordedBy: req.user._id,
      date: req.body.date || new Date(),
    });

    // If payment is Paid, update Deal paidAmount
    if (resolvedStatus === 'Paid') {
      dealRecord.paidAmount = (dealRecord.paidAmount || 0) + amountCheck.value;
      dealRecord.timeline.push({
        stage: dealRecord.stage,
        date: new Date(),
        notes: `Payment of ₹${amountCheck.value.toLocaleString('en-IN')} received via ${resolvedMethod} (Receipt #${receiptNumber})`,
        by: req.user.name,
      });

      // If fully paid and still in agreement, advance to Payment
      if (dealRecord.paidAmount >= dealRecord.value && dealRecord.stage === 'Agreement') {
        dealRecord.stage = 'Payment';
      }
      await dealRecord.save();
    }

    const populated = await Payment.findById(payment._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName')
      .populate('deal', 'title value');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payment status
// @route   PUT /api/payments/:id
// @access  Private (Admin, Finance)
exports.updatePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    const updates = filterAllowedKeys(req.body, PAYMENT_UPDATABLE_FIELDS);
    if (updates.amount !== undefined) {
      const amountCheck = validateAmount(updates.amount, { allowZero: false, label: 'Payment amount' });
      if (!amountCheck.valid) {
        return res.status(400).json({ success: false, message: amountCheck.message });
      }
      updates.amount = amountCheck.value;
    }

    if (updates.paymentMethod !== undefined && !PAYMENT_METHODS.includes(updates.paymentMethod)) {
      return res.status(400).json({ success: false, message: `Invalid paymentMethod: ${updates.paymentMethod}` });
    }

    if (updates.status !== undefined && !PAYMENT_STATUSES.includes(updates.status)) {
      return res.status(400).json({ success: false, message: `Invalid payment status: ${updates.status}` });
    }

    const oldStatus = payment.status;
    const oldAmount = payment.amount;

    Object.assign(payment, updates);
    await payment.save();

    // Recalculate deal paidAmount if status or amount changed
    if (payment.deal && (oldStatus !== payment.status || oldAmount !== payment.amount)) {
      const allPaidPayments = await Payment.find({ deal: payment.deal, status: 'Paid' });
      const totalPaid = calculatePaidTotal(allPaidPayments);
      await Deal.findByIdAndUpdate(payment.deal, { paidAmount: totalPaid });
    }

    const updated = await Payment.findById(payment._id)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName')
      .populate('deal', 'title value');

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private (Admin)
exports.deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    const dealId = payment.deal;
    await Payment.findByIdAndDelete(req.params.id);

    // Recalculate deal
    if (dealId) {
      const allPaid = await Payment.find({ deal: dealId, status: 'Paid' });
      const total = calculatePaidTotal(allPaid);
      await Deal.findByIdAndUpdate(dealId, { paidAmount: total });
    }

    res.status(200).json({ success: true, message: 'Payment deleted' });
  } catch (error) {
    next(error);
  }
};