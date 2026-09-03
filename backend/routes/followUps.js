const express = require('express');
const router = express.Router();
const { getFollowUps, createFollowUp, updateFollowUp, deleteFollowUp } = require('../controllers/followUpController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getFollowUps).post(createFollowUp);
router.route('/:id').put(updateFollowUp).delete(deleteFollowUp);

module.exports = router;