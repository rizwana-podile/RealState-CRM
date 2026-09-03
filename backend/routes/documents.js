const express = require('express');
const router = express.Router();
const { getDocuments, createDocument, updateDocumentStatus, deleteDocument } = require('../controllers/documentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getDocuments).post(createDocument);
router.patch('/:id/status', updateDocumentStatus);
router.delete('/:id', deleteDocument);

module.exports = router;