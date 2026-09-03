const express = require('express');
const router = express.Router();
const { getCommunications, createCommunication } = require('../controllers/communicationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getCommunications).post(createCommunication);

module.exports = router;