const express = require('express');
const router = express.Router();
const { getPayments, getPaymentById, createPayment, updatePayment, deletePayment } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getPayments).post(createPayment);
router.route('/:id').get(getPaymentById).put(authorize('ADMIN', 'FINANCE'), updatePayment).delete(authorize('ADMIN'), deletePayment);

module.exports = router;