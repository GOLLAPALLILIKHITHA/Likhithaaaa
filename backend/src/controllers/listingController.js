const { Op } = require('sequelize');
const Listing = require('../models/Listing');
const User = require('../models/User');
const { uploadToCloudinary } = require('../middleware/upload');

exports.createListing = async (req, res) => {
  try {
    const images = [];
    const documents = [];
    
    // Handle file uploads
    if (req.files) {
      // Separate images and documents
      const imageFiles = req.files.filter(file => file.fieldname === 'images');
      const documentFiles = req.files.filter(file => file.fieldname === 'documents');
      
      // Upload images
      for (const file of imageFiles) {
        const url = await uploadToCloudinary(file.buffer, file.mimetype);
        images.push(url);
      }
      
      // Upload documents
      for (const file of documentFiles) {
        const url = await uploadToCloudinary(file.buffer, file.mimetype);
        documents.push({
          url,
          originalName: file.originalname,
          uploadedAt: new Date()
        });
      }
    }
    
    // For property listings, set initial status as pending for admin review
    const isProperty = req.body.category === 'property_sell' || req.body.category === 'property_rent';
    const status = isProperty ? 'pending' : 'active';
    
    const listing = await Listing.create({ 
      ...req.body, 
      images, 
      ownerDocuments: documents,
      userId: req.user.id,
      status,
      commissionPercentage: req.body.commissionPercentage || 10.00 // Use form value or default
    });
    
    const message = isProperty 
      ? 'Property listing submitted successfully! Admin will review and approve within 24 hours.'
      : 'Listing created successfully!';
    
    res.status(201).json({ listing, message });
  } catch (err) {
    console.error('Create listing error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getListings = async (req, res) => {
  try {
    const { category, city, minPrice, maxPrice, subCategory, search, bhk, page = 1, limit = 12 } = req.query;
    const where = { 
      status: 'active',
      // Exclude rented properties from public listings
      [Op.not]: { status: 'rented' }
    };
    if (category) where.category = category;
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (subCategory) where.subCategory = { [Op.like]: `%${subCategory}%` };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = minPrice;
      if (maxPrice) where.price[Op.lte] = maxPrice;
    }
    if (search) {
      where[Op.or] = [
        { location: { [Op.like]: `%${search}%` } },
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { pincode: { [Op.like]: `%${search}%` } },
      ];
    }
    // BHK filter: map "1 BHK" -> bedrooms=1, "2 BHK" -> bedrooms=2, etc.
    if (bhk) {
      const bhkList = bhk.split(',').map((b) => {
        const match = b.trim().match(/^(\d+)/);
        return match ? parseInt(match[1]) : null;
      }).filter(Boolean);
      if (bhkList.length > 0) {
        where.bedrooms = { [Op.in]: bhkList };
      }
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Listing.findAndCountAll({
      where,
      include: [{ model: User, as: 'seller', attributes: ['id', 'name', 'avatar', 'isVerified'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    res.json({ listings: rows, total: count, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findByPk(req.params.id, {
      include: [{ model: User, as: 'seller', attributes: ['id', 'name', 'avatar', 'isVerified'] }],
    });
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    await listing.increment('views');
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findByPk(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Not found' });
    if (listing.userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    await listing.update(req.body);
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findByPk(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Not found' });
    if (listing.userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    await listing.destroy();
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFeatured = async (req, res) => {
  try {
    const listings = await Listing.findAll({
      where: { isFeatured: true, status: 'active' },
      include: [{ model: User, as: 'seller', attributes: ['id', 'name', 'avatar', 'isVerified'] }],
      limit: 8,
      order: [['createdAt', 'DESC']],
    });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

