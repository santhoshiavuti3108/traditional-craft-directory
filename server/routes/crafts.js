const express = require('express');
const Craft = require('../models/Craft');
const Artisan = require('../models/Artisan');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// GET /api/crafts - List all craft traditions with artisan counts
router.get('/', async (req, res, next) => {
  try {
    const { search, category, region, featured } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }
    if (region && region !== 'all') {
      filter.region = new RegExp(`^${escapeRegex(region)}$`, 'i');
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { category: regex },
        { region: regex },
        { clusterLocation: regex },
        { description: regex },
        { techniques: regex }
      ];
    }

    const crafts = await Craft.find(filter).sort({ featured: -1, name: 1 }).lean();

    const artisanStats = await Artisan.aggregate([
      {
        $group: {
          _id: '$craftName',
          totalArtisans: { $sum: 1 },
          verifiedArtisans: { $sum: { $cond: ['$verified', 1, 0] } }
        }
      }
    ]);

    const countMap = new Map(
      artisanStats.map((entry) => [String(entry._id).toLowerCase(), entry])
    );

    const enrichedCrafts = crafts.map((craft) => {
      const stats = countMap.get(craft.name.toLowerCase()) || {
        totalArtisans: 0,
        verifiedArtisans: 0
      };
      return {
        ...craft,
        artisanCount: stats.totalArtisans,
        verifiedArtisanCount: stats.verifiedArtisans
      };
    });

    res.json({ count: enrichedCrafts.length, crafts: enrichedCrafts });
  } catch (err) {
    next(err);
  }
});

// GET /api/crafts/:slug - Single craft with matching artisans
router.get('/:slug', async (req, res, next) => {
  try {
    const craft = await Craft.findOne({ slug: req.params.slug }).lean();
    if (!craft) {
      return res.status(404).json({ error: 'Craft tradition not found.' });
    }

    const artisans = await Artisan.find({
      $or: [
        { craft: craft._id },
        { craftName: new RegExp(`^${escapeRegex(craft.name)}$`, 'i') }
      ]
    })
      .sort({ verified: -1, viewCount: -1 })
      .lean();

    return res.json({ craft, artisans });
  } catch (err) {
    return next(err);
  }
});

// Admin CRUD for crafts
router.post('/', requireAdminAuth, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) {
      payload.slug = slugify(payload.name);
    }
    const craft = await Craft.create(payload);
    return res.status(201).json({ craft });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) {
      payload.slug = slugify(payload.name);
    }
    const craft = await Craft.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    if (!craft) {
      return res.status(404).json({ error: 'Craft tradition not found.' });
    }
    return res.json({ craft });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const craft = await Craft.findByIdAndDelete(req.params.id);
    if (!craft) {
      return res.status(404).json({ error: 'Craft tradition not found.' });
    }
    return res.json({ message: 'Craft removed.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
