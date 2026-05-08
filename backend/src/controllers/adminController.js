const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Subscription = require('../models/Subscription');
const PropertyRental = require('../models/PropertyRental');
const { Op } = require('sequelize');

// Admin login — credentials from .env
exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }
  const token = jwt.sign({ role: 'admin', email }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, admin: { email, role: 'admin', name: 'Admin' } });
};

// Dashboard stats
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalListings = await Listing.count();
    const activeListings = await Listing.count({ where: { status: 'active' } });
    const totalReviews = await Review.count();
    const totalMessages = await Message.count();
    
    // Rental statistics
    const totalRentals = await PropertyRental.count();
    const activeRentals = await PropertyRental.count({ where: { status: 'active' } });
    const totalRentalRevenue = await PropertyRental.sum('initialPayment', { where: { paymentStatus: 'paid' } }) || 0;
    
    const recentUsers = await User.findAll({ order: [['createdAt', 'DESC']], limit: 5, attributes: { exclude: ['password'] } });
    const recentListings = await Listing.findAll({ order: [['createdAt', 'DESC']], limit: 5, include: [{ model: User, as: 'seller', attributes: ['name', 'email'] }] });
    const categoryStats = await Listing.findAll({
      attributes: ['category', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
      group: ['category'],
    });
    const monthlyStats = await Listing.findAll({
      attributes: [
        [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m'), 'month'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m')],
      order: [[require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m'), 'DESC']],
      limit: 12
    });
    
    res.json({ 
      totalUsers, 
      totalListings, 
      activeListings, 
      totalReviews, 
      totalMessages, 
      totalRentals,
      activeRentals,
      totalRentalRevenue,
      recentUsers, 
      recentListings, 
      categoryStats, 
      monthlyStats 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
    const { count, rows } = await User.findAndCountAll({ where, attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']], limit: parseInt(limit), offset: (page - 1) * limit });
    res.json({ users: rows, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Verify / ban user
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.update(req.body);
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.destroy({ where: { id: req.params.id } });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all listings
exports.getListings = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const where = {};
    
    if (category) where.category = category;
    if (search) where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { city: { [Op.like]: `%${search}%` } }];
    
    const { count, rows } = await Listing.findAndCountAll({
      where, 
      order: [['createdAt', 'DESC']], 
      limit: parseInt(limit), 
      offset: (page - 1) * limit,
      include: [{ model: User, as: 'seller', attributes: ['id', 'name', 'email'] }],
    });
    
    res.json({ listings: rows, total: count });
  } catch (err) {
    console.error('Admin getListings error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Feature / verify / delete listing
exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findByPk(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Not found' });
    await listing.update(req.body);
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    await Listing.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reviews
exports.getReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      order: [['createdAt', 'DESC']], limit: 50,
      include: [{ model: User, as: 'reviewer', attributes: ['name', 'email'] }],
    });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    await Review.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== NEW ADMIN FUNCTIONS =====

// Create listing as admin
exports.createListing = async (req, res) => {
  try {
    const images = [];
    const documents = [];
    
    // Handle file uploads
    if (req.files) {
      // Handle images
      if (req.files.images) {
        for (const file of req.files.images) {
          const url = await require('../middleware/upload').uploadToCloudinary(file.buffer, file.mimetype);
          images.push(url);
        }
      }
      
      // Handle documents
      if (req.files.documents) {
        for (const file of req.files.documents) {
          const url = await require('../middleware/upload').uploadToCloudinary(file.buffer, file.mimetype);
          documents.push({
            url,
            originalName: file.originalname,
            uploadedAt: new Date()
          });
        }
      }
    }
    
    const listingData = {
      ...req.body,
      images,
      ownerDocuments: documents,
      userId: req.body.userId || 1, // Default to admin user
      status: 'active',
      isFeatured: req.body.isFeatured === 'true' || req.body.isFeatured === true,
      isVerified: req.body.isVerified === 'true' || req.body.isVerified === true || true, // Admin-created listings are auto-verified
      commissionPercentage: req.body.commissionPercentage ? parseFloat(req.body.commissionPercentage) : 10.00
    };
    
    // Parse amenities if it's a string
    if (typeof listingData.amenities === 'string') {
      try {
        listingData.amenities = JSON.parse(listingData.amenities);
      } catch (e) {
        listingData.amenities = [];
      }
    }
    
    // Convert numeric fields
    if (listingData.price) listingData.price = parseFloat(listingData.price);
    if (listingData.bedrooms) listingData.bedrooms = parseInt(listingData.bedrooms);
    if (listingData.bathrooms) listingData.bathrooms = parseInt(listingData.bathrooms);
    if (listingData.area) listingData.area = parseFloat(listingData.area);
    if (listingData.quantity) listingData.quantity = parseInt(listingData.quantity);
    if (listingData.floor) listingData.floor = parseInt(listingData.floor);
    if (listingData.totalFloors) listingData.totalFloors = parseInt(listingData.totalFloors);
    if (listingData.kmDriven) listingData.kmDriven = parseInt(listingData.kmDriven);
    if (listingData.minPrice) listingData.minPrice = parseFloat(listingData.minPrice);
    if (listingData.maxPrice) listingData.maxPrice = parseFloat(listingData.maxPrice);
    
    console.log('Creating listing with data:', listingData);
    
    const listing = await Listing.create(listingData);
    const fullListing = await Listing.findByPk(listing.id, {
      include: [{ model: User, as: 'seller', attributes: ['id', 'name', 'email'] }]
    });
    
    console.log('Created listing:', fullListing.toJSON());
    res.status(201).json(fullListing);
  } catch (err) {
    console.error('Admin create listing error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get all messages for admin oversight
exports.getMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { content: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Message.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'email'] },
        { model: Listing, attributes: ['id', 'title', 'category'] }
      ]
    });
    res.json({ messages: rows, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Send message as admin to any user
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, listingId, content } = req.body;
    const message = await Message.create({
      senderId: 1, // Admin user ID (you may need to adjust this)
      receiverId,
      listingId,
      content,
      isRead: false
    });
    const fullMessage = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'email'] },
        { model: Listing, attributes: ['id', 'title'] }
      ]
    });
    res.status(201).json(fullMessage);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    await Message.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bulk operations
exports.bulkUpdateListings = async (req, res) => {
  try {
    const { listingIds, updates } = req.body;
    await Listing.update(updates, { where: { id: { [Op.in]: listingIds } } });
    res.json({ message: `Updated ${listingIds.length} listings` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.bulkDeleteListings = async (req, res) => {
  try {
    const { listingIds } = req.body;
    await Listing.destroy({ where: { id: { [Op.in]: listingIds } } });
    res.json({ message: `Deleted ${listingIds.length} listings` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Advanced user management
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, isVerified = true } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      isVerified,
      createdBy: 'admin'
    });
    const { password: _, ...userWithoutPassword } = user.toJSON();
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// System settings and configuration
exports.getSystemSettings = async (req, res) => {
  try {
    // This could be expanded to include actual system settings from a settings table
    const settings = {
      siteName: 'INFRAALL',
      allowRegistration: true,
      requireEmailVerification: false,
      maxListingsPerUser: 50,
      featuredListingPrice: 99,
      categories: [
        'Apartments', 'Houses', 'Villas', 'Plots', 'Commercial',
        'Furniture', 'Electronics', 'Vehicles', 'Services'
      ],
      cities: [
        'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata',
        'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'
      ]
    };
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSystemSettings = async (req, res) => {
  try {
    // In a real app, you'd save these to a database
    const settings = req.body;
    res.json({ message: 'Settings updated successfully', settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Analytics and reports
exports.getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const userGrowth = await User.findAll({
      attributes: [
        [require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'date'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: dateFilter,
      group: [require('sequelize').fn('DATE', require('sequelize').col('createdAt'))],
      order: [[require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'ASC']]
    });

    const listingGrowth = await Listing.findAll({
      attributes: [
        [require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'date'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: dateFilter,
      group: [require('sequelize').fn('DATE', require('sequelize').col('createdAt'))],
      order: [[require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'ASC']]
    });

    const topCategories = await Listing.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: dateFilter,
      group: ['category'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('id')), 'DESC']],
      limit: 10
    });

    res.json({ userGrowth, listingGrowth, topCategories });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== SUBSCRIPTION MANAGEMENT =====

// Get all subscriptions with user details
exports.getSubscriptions = async (req, res) => {
  try {
    const { search, packageType, status, page = 1, limit = 20 } = req.query;
    const where = {};
    
    if (packageType) where.packageType = packageType;
    if (status) where.status = status;
    
    const { count, rows } = await Subscription.findAndCountAll({
      where,
      include: [{ 
        model: User, 
        as: 'user',
        attributes: ['id', 'name', 'email', 'phone'],
        where: search ? {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } }
          ]
        } : {}
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit
    });
    
    res.json({ subscriptions: rows, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get subscription analytics
exports.getSubscriptionAnalytics = async (req, res) => {
  try {
    const totalSubscriptions = await Subscription.count();
    const activeSubscriptions = await Subscription.count({ where: { status: 'active' } });
    const expiredSubscriptions = await Subscription.count({ where: { status: 'expired' } });
    
    // Revenue by package type
    const revenueByPackage = await Subscription.findAll({
      attributes: [
        'packageType',
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalRevenue'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['packageType'],
      raw: true
    });
    
    // Monthly revenue
    const monthlyRevenue = await Subscription.findAll({
      attributes: [
        [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m'), 'month'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'revenue'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'subscriptions']
      ],
      group: [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m')],
      order: [[require('sequelize').fn('DATE_FORMAT', require('sequelize').col('createdAt'), '%Y-%m'), 'DESC']],
      limit: 12,
      raw: true
    });
    
    // Total revenue
    const totalRevenue = await Subscription.sum('amount') || 0;
    
    console.log('Subscription Analytics:', {
      totalSubscriptions,
      activeSubscriptions,
      expiredSubscriptions,
      totalRevenue,
      revenueByPackage,
      monthlyRevenue
    });
    
    res.json({
      totalSubscriptions,
      activeSubscriptions,
      expiredSubscriptions,
      totalRevenue,
      revenueByPackage,
      monthlyRevenue
    });
  } catch (err) {
    console.error('Subscription analytics error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Manual subscription management
exports.updateSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findByPk(req.params.id);
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    
    await subscription.update(req.body);
    const updatedSubscription = await Subscription.findByPk(req.params.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
    });
    
    res.json(updatedSubscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create manual subscription
exports.createSubscription = async (req, res) => {
  try {
    const { userId, packageType, amount, startDate, endDate } = req.body;
    
    const subscription = await Subscription.create({
      userId,
      packageType,
      amount: amount || (packageType === 'Monthly' ? 99900 : packageType === 'Weekly' ? 29900 : 999900),
      startDate: startDate || new Date(),
      endDate,
      status: 'active'
    });
    
    const fullSubscription = await Subscription.findByPk(subscription.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
    });
    
    res.status(201).json(fullSubscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get payment history
exports.getPaymentHistory = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const where = {};
    
    if (search) {
      where.razorpayPaymentId = { [Op.like]: `%${search}%` };
    }
    
    const { count, rows } = await Subscription.findAndCountAll({
      where: {
        ...where,
        razorpayPaymentId: { [Op.not]: null }
      },
      include: [{ 
        model: User, 
        as: 'user',
        attributes: ['id', 'name', 'email', 'phone'],
        where: search ? {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } }
          ]
        } : {}
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit
    });
    
    res.json({ payments: rows, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== OWNER & DOCUMENT MANAGEMENT =====

// Get comprehensive owner details with documents
exports.getOwnerDetails = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const where = {
      category: 'property_sell' // Only show sell properties
    };
    
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { contactPerson: { [Op.like]: `%${search}%` } },
        { businessName: { [Op.like]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await Listing.findAndCountAll({
      where,
      include: [
        { 
          model: User, 
          as: 'seller',
          attributes: ['id', 'name', 'email', 'phone', 'isVerified']
        }
      ],
      attributes: [
        'id', 'title', 'category', 'price', 'city', 'status', 'location',
        'contactPerson', 'contactPhone', 'contactEmail', 'whatsappNumber',
        'businessName', 'businessAddress', 'ownerDocuments', 'thalukaDocuments',
        'agreementDocument', 'commissionPercentage', 'ownerBankDetails',
        'ownerAadhaar', 'ownerPan', 'createdAt', 'bedrooms', 'bathrooms', 'area'
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit
    });
    
    // Manually fetch buy requests for sold properties
    const listingIds = rows.map(listing => listing.id);
    const buyRequests = await require('../models/BuyRequest').findAll({
      where: { 
        listingId: { [Op.in]: listingIds },
        status: 'completed'
      },
      include: [
        {
          model: User,
          as: 'buyer',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ],
      attributes: ['id', 'listingId', 'status', 'buyerMessage', 'adminNotes', 'agreementDocuments', 'createdAt', 'completedAt']
    });
    
    // Add buy requests to listings
    const ownersWithBuyRequests = rows.map(listing => {
      const listingBuyRequests = buyRequests.filter(br => br.listingId === listing.id);
      return {
        ...listing.toJSON(),
        buyRequests: listingBuyRequests
      };
    });
    
    res.json({ owners: ownersWithBuyRequests, total: count });
  } catch (err) {
    console.error('Get owner details error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Update owner documents and details
exports.updateOwnerDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findByPk(id);
    
    if (!listing) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    // Handle file uploads for documents
    const updates = { ...req.body };
    
    if (req.files) {
      const uploadToCloudinary = require('../middleware/upload').uploadToCloudinary;
      
      // Handle owner documents
      if (req.files.ownerDocuments) {
        const ownerDocs = [];
        for (const file of req.files.ownerDocuments) {
          const url = await uploadToCloudinary(file.buffer);
          ownerDocs.push(url);
        }
        updates.ownerDocuments = [...(listing.ownerDocuments || []), ...ownerDocs];
      }
      
      // Handle thaluka documents
      if (req.files.thalukaDocuments) {
        const thalukaDocs = [];
        for (const file of req.files.thalukaDocuments) {
          const url = await uploadToCloudinary(file.buffer);
          thalukaDocs.push(url);
        }
        updates.thalukaDocuments = [...(listing.thalukaDocuments || []), ...thalukaDocs];
      }
      
      // Handle agreement document
      if (req.files.agreementDocument && req.files.agreementDocument[0]) {
        const url = await uploadToCloudinary(req.files.agreementDocument[0].buffer);
        updates.agreementDocument = url;
      }
    }
    
    // Parse bank details if provided as string
    if (updates.ownerBankDetails && typeof updates.ownerBankDetails === 'string') {
      try {
        updates.ownerBankDetails = JSON.parse(updates.ownerBankDetails);
      } catch (e) {
        updates.ownerBankDetails = {};
      }
    }
    
    await listing.update(updates);
    
    const updatedListing = await Listing.findByPk(id, {
      include: [{ 
        model: User, 
        as: 'seller',
        attributes: ['id', 'name', 'email', 'phone', 'isVerified']
      }]
    });
    
    res.json(updatedListing);
  } catch (err) {
    console.error('Update owner details error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get commission analytics
exports.getCommissionAnalytics = async (req, res) => {
  try {
    const totalProperties = await Listing.count();
    const propertiesWithCommission = await Listing.count({
      where: { commissionPercentage: { [Op.gt]: 0 } }
    });
    
    // Average commission percentage
    const avgCommission = await Listing.findOne({
      attributes: [[require('sequelize').fn('AVG', require('sequelize').col('commissionPercentage')), 'avgCommission']],
      raw: true
    });
    
    // Commission breakdown by percentage
    const commissionBreakdown = await Listing.findAll({
      attributes: [
        'commissionPercentage',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
        [require('sequelize').fn('SUM', require('sequelize').col('price')), 'totalValue']
      ],
      where: { commissionPercentage: { [Op.gt]: 0 } },
      group: ['commissionPercentage'],
      order: [['commissionPercentage', 'ASC']],
      raw: true
    });
    
    // Properties by category with commission
    const categoryCommission = await Listing.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('AVG', require('sequelize').col('commissionPercentage')), 'avgCommission'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: { commissionPercentage: { [Op.gt]: 0 } },
      group: ['category'],
      raw: true
    });
    
    res.json({
      totalProperties,
      propertiesWithCommission,
      averageCommission: parseFloat(avgCommission.avgCommission || 0).toFixed(2),
      commissionBreakdown,
      categoryCommission
    });
  } catch (err) {
    console.error('Commission analytics error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Bulk update commission percentages
exports.bulkUpdateCommission = async (req, res) => {
  try {
    const { listingIds, commissionPercentage } = req.body;
    
    if (!listingIds || !Array.isArray(listingIds) || listingIds.length === 0) {
      return res.status(400).json({ message: 'Invalid listing IDs' });
    }
    
    if (commissionPercentage < 0 || commissionPercentage > 100) {
      return res.status(400).json({ message: 'Commission percentage must be between 0 and 100' });
    }
    
    await Listing.update(
      { commissionPercentage },
      { where: { id: { [Op.in]: listingIds } } }
    );
    
    res.json({ 
      message: `Updated commission to ${commissionPercentage}% for ${listingIds.length} properties` 
    });
  } catch (err) {
    console.error('Bulk update commission error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get document verification status
exports.getDocumentStatus = async (req, res) => {
  try {
    const totalListings = await Listing.count();
    
    const withOwnerDocs = await Listing.count({
      where: { ownerDocuments: { [Op.ne]: '[]' } }
    });
    
    const withThalukaDocs = await Listing.count({
      where: { thalukaDocuments: { [Op.ne]: '[]' } }
    });
    
    const withAgreements = await Listing.count({
      where: { agreementDocument: { [Op.ne]: null } }
    });
    
    const withBankDetails = await Listing.count({
      where: { ownerBankDetails: { [Op.ne]: '{}' } }
    });
    
    const completeDocumentation = await Listing.count({
      where: {
        [Op.and]: [
          { ownerDocuments: { [Op.ne]: '[]' } },
          { thalukaDocuments: { [Op.ne]: '[]' } },
          { agreementDocument: { [Op.ne]: null } },
          { ownerBankDetails: { [Op.ne]: '{}' } }
        ]
      }
    });
    
    res.json({
      totalListings,
      withOwnerDocs,
      withThalukaDocs,
      withAgreements,
      withBankDetails,
      completeDocumentation,
      completionPercentage: totalListings > 0 ? ((completeDocumentation / totalListings) * 100).toFixed(2) : 0
    });
  } catch (err) {
    console.error('Document status error:', err);
    res.status(500).json({ message: err.message });
  }
};

