const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const Artisan = require('../models/Artisan');
const Craft = require('../models/Craft');
const Category = require('../models/Category');
const Region = require('../models/Region');
const Inquiry = require('../models/Inquiry');
const { requireAdminAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/admin/login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    const identifier = String(username).trim().toLowerCase();
    const admin = await AdminUser.findOne({
      $or: [{ username: String(username).trim() }, { email: identifier }]
    });

    if (!admin) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const valid = await bcrypt.compare(String(password), admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/me
router.get('/me', requireAdminAuth, (req, res) => {
  res.json({ admin: req.admin });
});

// GET /api/admin/kpis - Full administrative KPIs & accuracy summary
router.get('/kpis', requireAdminAuth, async (_req, res, next) => {
  try {
    const [
      totalArtisans,
      verifiedArtisans,
      pendingArtisans,
      needsReviewArtisans,
      totalCrafts,
      totalCategories,
      activeCategories,
      totalRegions,
      activeRegions,
      totalInquiries,
      openInquiries,
      viewAgg,
      representedCategories,
      representedRegions
    ] = await Promise.all([
      Artisan.countDocuments(),
      Artisan.countDocuments({ verified: true }),
      Artisan.countDocuments({ verified: false }),
      Artisan.countDocuments({ accuracyStatus: 'needs_review' }),
      Craft.countDocuments({ isActive: true }),
      Category.countDocuments(),
      Category.countDocuments({ isActive: true }),
      Region.countDocuments(),
      Region.countDocuments({ isActive: true }),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: { $in: ['new', 'flagged'] } }),
      Artisan.aggregate([
        {
          $group: {
            _id: null,
            totalViews: { $sum: '$viewCount' },
            totalInquiryCounter: { $sum: '$inquiryCount' }
          }
        }
      ]),
      Artisan.distinct('craftCategory', { verified: true }),
      Artisan.distinct('region', { verified: true })
    ]);

    const totalProfileViews = viewAgg[0]?.totalViews || 0;

    // User engagement rate: inquiries submitted per 100 profile views (percentage)
    const userEngagementRate =
      totalProfileViews > 0
        ? Number(((totalInquiries / totalProfileViews) * 100).toFixed(1))
        : 0;

    // Verified artisan ratio: percentage of listed artisans who have passed verification
    const verifiedArtisanRatio =
      totalArtisans > 0
        ? Number(((verifiedArtisans / totalArtisans) * 100).toFixed(1))
        : 0;

    // Platform adoption rate: weighted regional & category coverage by verified artisans
    const categoryCoverage =
      activeCategories > 0 ? Math.min(representedCategories.length / activeCategories, 1) : 0;
    const regionCoverage =
      activeRegions > 0 ? Math.min(representedRegions.length / activeRegions, 1) : 0;
    const platformAdoptionRate = Number((((categoryCoverage + regionCoverage) / 2) * 100).toFixed(1));

    res.json({
      kpis: {
        totalArtisans,
        verifiedArtisans,
        pendingArtisans,
        needsReviewArtisans,
        totalProfileViews,
        totalInquiries,
        openInquiries,
        totalCrafts,
        totalCategories,
        activeCategories,
        totalRegions,
        activeRegions,
        userEngagementRate,
        verifiedArtisanRatio,
        platformAdoptionRate,
        verifiedCategoriesCovered: representedCategories.length,
        verifiedRegionsCovered: representedRegions.length
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
