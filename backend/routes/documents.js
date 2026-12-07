const express = require('express');
const router = express.Router();
const { getDocuments, createDocument, updateDocumentStatus, deleteDocument } = require('../controllers/documentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getDocuments).post(createDocument);
router.patch('/:id/status', authorize('ADMIN', 'MANAGER', 'FINANCE'), updateDocumentStatus);
router.delete('/:id', authorize('ADMIN', 'MANAGER', 'FINANCE'), deleteDocument);

module.exports = router;