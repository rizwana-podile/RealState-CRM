const mongoose = require('mongoose');

const communicationSchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['Call', 'Email', 'WhatsApp', 'Meeting'],
      default: 'Call',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    subject: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
    outcome: {
      type: String,
      default: 'Follow-up needed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Communication', communicationSchema);