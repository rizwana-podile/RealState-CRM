const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Deal title is required'],
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    value: {
      type: Number,
      required: [true, 'Deal value is required'],
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    stage: {
      type: String,
      enum: [
        'New Opportunity',
        'Qualified',
        'Property Shortlisted',
        'Site Visit',
        'Negotiation',
        'Agreement',
        'Payment',
        'Closed Won',
        'Closed Lost',
      ],
      default: 'New Opportunity',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 20,
    },
    expectedCloseDate: {
      type: Date,
    },
    closingDate: {
      type: Date,
    },
    notes: [
      {
        content: String,
        authorName: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    timeline: [
      {
        stage: String,
        date: { type: Date, default: Date.now },
        notes: String,
        by: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
