const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Lead name is required'],
      trim: true,
    },
    email: {
      lowercase: true,
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    location: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['Website', 'MagicBricks', '99acres', 'Social Media', 'Referral', 'Walk-in', 'Direct', 'Campaign', 'Other'],
      default: 'Website',
    },
    budget: {
      min: 0,
      type: Number,
      default: 0,
    },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'Independent House', 'Plot', 'Commercial', 'Office', 'Shop', 'Warehouse'],
      default: 'Apartment',
    },
    preferredLocation: {
      type: String,
      default: '',
    },
    requirement: {
      type: String,
      default: '',
    },
    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Site Visit', 'Negotiation', 'Converted', 'Lost'],
      default: 'New',
    },
    notes: [
      {
        content: String,
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        authorName: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    nextFollowUp: {
      type: Date,
    },
    convertedCustomer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    interestedProperties: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
      },
    ],
    timeline: [
      {
        action: String,
        description: String,
        date: { type: Date, default: Date.now },
        by: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);
