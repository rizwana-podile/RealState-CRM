const Property = require('../models/Property');
const Deal = require('../models/Deal');
const SiteVisit = require('../models/SiteVisit');
const { escapeRegex, parsePagination } = require('../utils/queryHelpers');

// @desc    Get all properties with filtering, search, sorting, pagination
// @route   GET /api/properties
// @access  Private / Public
exports.getProperties = async (req, res, next) => {
  try {
    const {
      search,
      propertyType,
      listingType,
      city,
      status,
      bedrooms,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    if (propertyType && propertyType !== 'All') {
      query.propertyType = propertyType;
    }

    if (listingType && listingType !== 'All') {
      query.listingType = listingType;
    }

    if (city && city !== 'All') {
      const safeCity = escapeRegex(city);
      if (safeCity) {
        query.city = { $regex: safeCity, $options: 'i' };
      }
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (bedrooms && bedrooms !== 'All') {
      const parsedBedrooms = Number(bedrooms);
      if (Number.isFinite(parsedBedrooms) && parsedBedrooms >= 0) {
        query.bedrooms = parsedBedrooms;
      }
    }

    if (minPrice || maxPrice) {
      const parsedMin = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
      const parsedMax = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;
      const priceFilter = {};
      if (parsedMin !== null && Number.isFinite(parsedMin)) priceFilter.$gte = parsedMin;
      if (parsedMax !== null && Number.isFinite(parsedMax)) priceFilter.$lte = parsedMax;
      if (Object.keys(priceFilter).length > 0) {
        query.price = priceFilter;
      }
    }

    if (search) {
      const safeSearch = escapeRegex(search);
      if (safeSearch) {
        query.$or = [
          { propertyName: { $regex: safeSearch, $options: 'i' } },
          { location: { $regex: safeSearch, $options: 'i' } },
          { city: { $regex: safeSearch, $options: 'i' } },
          { description: { $regex: safeSearch, $options: 'i' } },
        ];
      }
    }

    const sortOptions = {};
    if (sortBy === 'priceLow') {
      sortOptions.price = 1;
    } else if (sortBy === 'priceHigh') {
      sortOptions.price = -1;
    } else if (sortBy === 'oldest') {
      sortOptions.createdAt = 1;
    } else {
      sortOptions.createdAt = -1;
    }

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit);
    const total = await Property.countDocuments(query);

    const properties = await Property.find(query)
      .populate('assignedAgent', 'name email phone avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(safeLimit);

    res.status(200).json({
      success: true,
      count: properties.length,
      total,
      totalPages: Math.ceil(total / safeLimit),
      currentPage: safePage,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property details
// @route   GET /api/properties/:id
// @access  Private
exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('assignedAgent', 'name email phone avatar');
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    // Fetch related visits and deals
    const [deals, siteVisits, related] = await Promise.all([
      Deal.find({ property: property._id }).populate('customer', 'name phone').populate('agent', 'name'),
      SiteVisit.find({ property: property._id }).populate('customer', 'name').populate('agent', 'name'),
      Property.find({
        _id: { $ne: property._id },
        $or: [{ city: property.city }, { propertyType: property.propertyType }],
      }).limit(4),
    ]);

    res.status(200).json({
      success: true,
      data: {
        ...property.toObject(),
        deals,
        siteVisits,
        relatedProperties: related,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (Admin, Property Manager, Manager)
exports.createProperty = async (req, res, next) => {
  try {
    const propertyData = { ...req.body };
    if (!propertyData.assignedAgent && req.user.role === 'AGENT') {
      propertyData.assignedAgent = req.user._id;
    }

    // Provide placeholder luxury property photos if none given
    if (!propertyData.images || propertyData.images.length === 0) {
      propertyData.images = [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      ];
    }

    const property = await Property.create(propertyData);
    const populated = await Property.findById(property._id).populate('assignedAgent', 'name email avatar');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private
exports.updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    Object.assign(property, req.body);
    await property.save();

    const updated = await Property.findById(property._id).populate('assignedAgent', 'name email avatar');
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Admin, Property Manager)
exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Property removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Quick status change (e.g. mark Available, Sold, Reserved)
// @route   PATCH /api/properties/:id/status
// @access  Private
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    property.status = status;
    await property.save();

    res.status(200).json({
      success: true,
      message: `Property status updated to ${status}`,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};