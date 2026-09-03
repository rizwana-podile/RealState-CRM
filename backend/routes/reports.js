const express = require('express');
const router = express.Router();
const { getSalesReport, getLeadReport, getAgentReport, getPropertyReport, getFinanceReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/sales', getSalesReport);
router.get('/leads', getLeadReport);
router.get('/agents', getAgentReport);
router.get('/properties', getPropertyReport);
router.get('/finance', getFinanceReport);

module.exports = router;