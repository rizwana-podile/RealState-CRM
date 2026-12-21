const Document = require('../models/Document');

// @desc    Get all documents
// @route   GET /api/documents
// @access  Private
exports.getDocuments = async (req, res, next) => {
  try {
    const { customer, property, deal, type, status } = req.query;
    const query = {};

    if (customer) query.customer = customer;
    if (property) query.property = property;
    if (deal) query.deal = deal;
    if (type && type !== 'All') query.type = type;
    if (status && status !== 'All') query.status = status;

    const documents = await Document.find(query)
      .populate('customer', 'name phone')
      .populate('property', 'propertyName')
      .populate('deal', 'title')
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: documents.length, data: documents });
  } catch (error) {
    next(error);
  }
};

// @desc    Create document record
// @route   POST /api/documents
// @access  Private
exports.createDocument = async (req, res, next) => {
  try {
    const allowed = ['title', 'name', 'type', 'fileUrl', 'fileName', 'customer', 'property', 'deal', 'notes'];
    const docData = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key) && req.body[key] !== undefined) {
        docData[key] = req.body[key];
      }
    }
    docData.uploadedBy = req.user._id;

    const doc = await Document.create(docData);
    const populated = await Document.findById(doc._id)
      .populate('customer', 'name')
      .populate('property', 'propertyName');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update document status (Verify / Reject)
// @route   PATCH /api/documents/:id/status
// @access  Private
exports.updateDocumentStatus = async (req, res, next) => {
  try {
    const ALLOWED_STATUSES = ['Pending', 'Verified', 'Rejected'];
    const status = req.body?.status;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid document status' });
    }
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    doc.status = status;
    await doc.save();

    res.status(200).json({ success: true, message: `Document marked as ${status}`, data: doc });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
exports.deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    await Document.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Document deleted' });
  } catch (error) {
    next(error);
  }
};