const Payment = require('../models/Payment');
const Deal = require('../models/Deal');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');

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

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const transactionId = req.body.transactionId || `TXN-${Date.now()}-${randomSuffix}`;
    const receiptNumber = req.body.receiptNumber || `RCP-${Date.now().toString().slice(-6)}-${randomSuffix.toString().slice(-3)}`;

    const payment = await Payment.create({
      customer,
      property,
      deal,
      amount: Number(amount),
      paymentMethod: paymentMethod || 'Bank Transfer',
      status: status || 'Paid',
      transactionId,
      receiptNumber,
      notes: notes || '',
      recordedBy: req.user._id,
      date: req.body.date || new Date(),
    });

    // If payment is Paid, update Deal paidAmount
    if (deal && (status === 'Paid' || !status)) {
      const dealRecord = await Deal.findById(deal);
      if (dealRecord) {
        dealRecord.paidAmount = (dealRecord.paidAmount || 0) + Number(amount);
        dealRecord.timeline.push({
          stage: dealRecord.stage,
          date: new Date(),
          notes: `Payment of ₹${(amount).toLocaleString('en-IN')} received via ${paymentMethod || 'Bank Transfer'} (Receipt #${receiptNumber})`,
          by: req.user.name,
        });

        // If fully paid and still in agreement, advance to Payment/Closed Won
        if (dealRecord.paidAmount >= dealRecord.value && dealRecord.stage === 'Agreement') {
          dealRecord.stage = 'Payment';
        }
        await dealRecord.save();
      }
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

    const oldStatus = payment.status;
    const oldAmount = payment.amount;

    Object.assign(payment, req.body);
    await payment.save();

    // Recalculate deal paidAmount if status or amount changed
    if (payment.deal && (oldStatus !== payment.status || oldAmount !== payment.amount)) {
      const allPaidPayments = await Payment.find({ deal: payment.deal, status: 'Paid' });
      const totalPaid = allPaidPayments.reduce((sum, p) => sum + p.amount, 0);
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
      const total = allPaid.reduce((sum, p) => sum + p.amount, 0);
      await Deal.findByIdAndUpdate(dealId, { paidAmount: total });
    }

    res.status(200).json({ success: true, message: 'Payment deleted' });
  } catch (error) {
    next(error);
  }
};