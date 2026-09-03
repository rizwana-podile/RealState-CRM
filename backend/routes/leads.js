const express = require('express');
const router = express.Router();
const { getLeads, getLeadById, createLead, updateLead, deleteLead, addNote, convertToCustomer } = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getLeads).post(createLead);
router.route('/:id').get(getLeadById).put(updateLead).delete(authorize('ADMIN', 'MANAGER'), deleteLead);
router.post('/:id/notes', addNote);
router.post('/:id/convert', convertToCustomer);

module.exports = router;