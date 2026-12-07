const express = require('express');
const router = express.Router();
const { getProperties, getPropertyById, createProperty, updateProperty, deleteProperty, updateStatus } = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getProperties);
router.get('/:id', getPropertyById);
router.post('/', protect, authorize('ADMIN', 'PROPERTY_MANAGER', 'MANAGER'), createProperty);
router.put('/:id', protect, authorize('ADMIN', 'PROPERTY_MANAGER', 'MANAGER'), updateProperty);
router.patch('/:id/status', protect, authorize('ADMIN', 'PROPERTY_MANAGER', 'MANAGER'), updateStatus);
router.delete('/:id', protect, authorize('ADMIN', 'PROPERTY_MANAGER'), deleteProperty);

module.exports = router;