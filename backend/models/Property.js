const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    propertyName: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
    },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'Independent House', 'Plot', 'Commercial', 'Office', 'Shop', 'Warehouse'],
      required: true,
    },
    listingType: {
      type: String,
      enum: ['Sale', 'Rent'],
      default: 'Sale',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    area: {
      type: String,
      default: '',
    },
    squareFeet: {
      type: Number,
      required: true,
      min: 0,
    },
    bedrooms: {
      type: Number,
      default: 2,
      min: 0,
      max: 50,
    },
    bathrooms: {
      type: Number,
      default: 2,
      min: 0,
      max: 50,
    },
    furnishing: {
      type: String,
      enum: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'],
      default: 'Semi-Furnished',
    },
    parking: {
      type: String,
      default: '1 Car',
    },
    amenities: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    owner: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' },
      email: { type: String, default: '' },
    },
    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Under Negotiation', 'Sold', 'Rented', 'Inactive'],
      default: 'Available',
    },
    listedDate: {
      type: Date,
      default: Date.now,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
