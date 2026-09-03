const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getManagerDashboard,
  getAgentDashboard,
  getPropertyDashboard,
  getFinanceDashboard,
  getMarketingDashboard,
  getSalesDashboard,
  getOperationsDashboard,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/admin', getAdminDashboard);
router.get('/manager', getManagerDashboard);
router.get('/agent', getAgentDashboard);
router.get('/property', getPropertyDashboard);
router.get('/finance', getFinanceDashboard);
router.get('/marketing', getMarketingDashboard);
router.get('/sales', getSalesDashboard);
router.get('/operations', getOperationsDashboard);

module.exports = router;