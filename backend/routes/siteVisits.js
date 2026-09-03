const express = require('express');
const router = express.Router();
const { getSiteVisits, createSiteVisit, updateSiteVisit, deleteSiteVisit } = require('../controllers/siteVisitController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getSiteVisits).post(createSiteVisit);
router.route('/:id').put(updateSiteVisit).delete(deleteSiteVisit);

module.exports = router;