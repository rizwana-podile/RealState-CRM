const express = require('express');
const router = express.Router();
const { getDeals, getDealById, createDeal, updateDeal, updateStage, deleteDeal, addNote } = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getDeals).post(createDeal);
router.route('/:id').get(getDealById).put(updateDeal).delete(authorize('ADMIN', 'MANAGER'), deleteDeal);
router.patch('/:id/stage', updateStage);
router.post('/:id/notes', addNote);

module.exports = router;