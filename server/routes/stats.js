const express = require('express');
const Artisan = require('../models/Artisan');
const Craft = require('../models/Craft');
const Inquiry = require('../models/Inquiry');
const Region = require('../models/Region');

const router = express.Router();

// GET /api/stats/public - Live KPI summary for Home Page
router.get('/public', async (_req, res, next) => {
  try {
    const [
      totalArtisans,
      verifiedArtisans,
      totalCrafts,
      totalRegions,
      totalInquiries,
      viewAgg,
      representedRegions
    ] = await Promise.all([
      Artisan.countDocuments(),
      Artisan.countDocuments({ verified: true }),
      Craft.countDocuments({ isActive: true }),
      Region.countDocuments({ isActive: true }),
      Inquiry.countDocuments(),
      Artisan.aggregate([{ $group: { _id: null, totalViews: { $sum: '$viewCount' } } }]),
      Artisan.distinct('region', { verified: true })
    ]);

    const totalProfileViews = viewAgg[0]?.totalViews || 0;
    const verifiedRatio =
      totalArtisans > 0 ? Number(((verifiedArtisans / totalArtisans) * 100).toFixed(1)) : 0;

    res.json({
      stats: {
        totalArtisans,
        verifiedArtisans,
        totalCrafts,
        totalRegions,
        verifiedRegionsCount: representedRegions.length,
        totalProfileViews,
        totalInquiries,
        verifiedRatio
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
