const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      enum: ['Meta Ads', 'Google Search', '99acres Banner', 'MagicBricks Promoted', 'Print Media', 'SMS Campaign', 'Email Blast', 'Referral Network'],
      default: 'Meta Ads',
    },
    budget: {
      min: 0,
      type: Number,
      default: 0,
    },
    spent: {
      min: 0,
      type: Number,
      default: 0,
    },
    leadsGenerated: {
      type: Number,
      default: 0,
    },
    conversions: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Paused'],
      default: 'Active',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', campaignSchema);
