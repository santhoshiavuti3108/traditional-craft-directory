const express = require('express');
const Artisan = require('../models/Artisan');
const Craft = require('../models/Craft');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeArtworkImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .map((item) => {
      if (typeof item === 'string') {
        const url = item.trim();
        return url ? { url, caption: '' } : null;
      }
      if (item && typeof item === 'object' && item.url) {
        return {
          url: String(item.url).trim(),
          caption: item.caption ? String(item.caption).trim() : ''
        };
      }
      return null;
    })
    .filter(Boolean);
}

// GET /api/artisans - Public directory listing with search & filters
router.get('/', async (req, res, next) => {
  try {
    const { search, category, region, specialization, verified, craftName, sort } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      filter.craftCategory = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }
    if (region && region !== 'all') {
      filter.region = new RegExp(`^${escapeRegex(region)}$`, 'i');
    }
    if (specialization && specialization !== 'all') {
      filter.specialization = new RegExp(escapeRegex(specialization), 'i');
    }
    if (craftName && craftName !== 'all') {
      filter.craftName = new RegExp(escapeRegex(craftName), 'i');
    }
    if (verified === 'true') {
      filter.verified = true;
    } else if (verified === 'false') {
      filter.verified = false;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { craftName: regex },
        { craftCategory: regex },
        { specialization: regex },
        { region: regex },
        { culturalOrigin: regex },
        { techniquesUsed: regex },
        { background: regex }
      ];
    }

    let sortSpec = { verified: -1, featured: -1, viewCount: -1, createdAt: -1 };
    if (sort === 'views') sortSpec = { viewCount: -1, verified: -1 };
    if (sort === 'experience') sortSpec = { yearsOfExperience: -1, verified: -1 };
    if (sort === 'newest') sortSpec = { createdAt: -1 };
    if (sort === 'name') sortSpec = { name: 1 };

    const artisans = await Artisan.find(filter).sort(sortSpec).lean();

    res.json({
      count: artisans.length,
      artisans
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/artisans/filters/meta - Distinct filter options derived from live database
router.get('/filters/meta', async (_req, res, next) => {
  try {
    const [categories, regions, specializations] = await Promise.all([
      Artisan.distinct('craftCategory'),
      Artisan.distinct('region'),
      Artisan.distinct('specialization')
    ]);

    res.json({
      categories: categories.filter(Boolean).sort(),
      regions: regions.filter(Boolean).sort(),
      specializations: specializations.filter(Boolean).sort()
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/artisans/:id - Public artisan profile; increments viewCount unless trackView=false
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const trackView = req.query.trackView !== 'false';

    const artisan = trackView
      ? await Artisan.findByIdAndUpdate(
          id,
          { $inc: { viewCount: 1 } },
          { new: true }
        ).lean()
      : await Artisan.findById(id).lean();

    if (!artisan) {
      return res.status(404).json({ error: 'Artisan profile not found.' });
    }

    return res.json({ artisan });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid artisan identifier.' });
    }
    return next(err);
  }
});

// POST /api/artisans/register - Public onboarding submission (verified defaults to false)
router.post('/register', async (req, res, next) => {
  try {
    const {
      name,
      craftName,
      craftCategory,
      specialization,
      yearsOfExperience,
      region,
      culturalOrigin,
      workshopAddress,
      background,
      techniquesUsed,
      contactInfo,
      artworkImages,
      giTagNumber,
      submittedBy
    } = req.body;

    if (
      !name ||
      !craftName ||
      !craftCategory ||
      !specialization ||
      yearsOfExperience === undefined ||
      !region ||
      !culturalOrigin ||
      !workshopAddress ||
      !background ||
      !techniquesUsed
    ) {
      return res.status(400).json({
        error: 'Please complete all required artisan, workshop, craft, and technique fields.'
      });
    }

    const matchedCraft = await Craft.findOne({
      name: new RegExp(`^${escapeRegex(craftName.trim())}$`, 'i')
    });

    const newArtisan = await Artisan.create({
      name: String(name).trim(),
      craft: matchedCraft ? matchedCraft._id : null,
      craftName: String(craftName).trim(),
      craftCategory: String(craftCategory).trim(),
      specialization: String(specialization).trim(),
      yearsOfExperience: Number(yearsOfExperience),
      region: String(region).trim(),
      culturalOrigin: String(culturalOrigin).trim(),
      workshopAddress: String(workshopAddress).trim(),
      background: String(background).trim(),
      techniquesUsed: String(techniquesUsed).trim(),
      contactInfo: {
        phone: contactInfo?.phone ? String(contactInfo.phone).trim() : '',
        email: contactInfo?.email ? String(contactInfo.email).trim() : '',
        websiteOrSocial: contactInfo?.websiteOrSocial ? String(contactInfo.websiteOrSocial).trim() : '',
        preferredContactMethod: contactInfo?.preferredContactMethod || 'Phone / WhatsApp'
      },
      artworkImages: normalizeArtworkImages(artworkImages),
      giTagNumber: giTagNumber ? String(giTagNumber).trim() : '',
      verified: false, // Strict requirement: unverified until admin approval
      accuracyStatus: 'needs_review',
      submittedBy: submittedBy === 'cooperative' ? 'cooperative' : 'artisan'
    });

    return res.status(201).json({
      message: 'Artisan profile submitted successfully. It is pending administrative verification.',
      artisan: newArtisan
    });
  } catch (err) {
    return next(err);
  }
});

// Admin CRUD & verification routes
router.post('/', requireAdminAuth, async (req, res, next) => {
  try {
    const body = { ...req.body };
    body.artworkImages = normalizeArtworkImages(body.artworkImages);
    body.submittedBy = 'admin';
    if (body.craftName && !body.craft) {
      const matchedCraft = await Craft.findOne({
        name: new RegExp(`^${escapeRegex(String(body.craftName).trim())}$`, 'i')
      });
      if (matchedCraft) body.craft = matchedCraft._id;
    }

    const artisan = await Artisan.create(body);
    return res.status(201).json({ artisan });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.artworkImages !== undefined) {
      updates.artworkImages = normalizeArtworkImages(updates.artworkImages);
    }

    const artisan = await Artisan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!artisan) {
      return res.status(404).json({ error: 'Artisan profile not found.' });
    }
    return res.json({ artisan });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/verify', requireAdminAuth, async (req, res, next) => {
  try {
    const { verified, verificationNotes, accuracyStatus, accuracyNotes } = req.body;
    const artisan = await Artisan.findById(req.params.id);
    if (!artisan) {
      return res.status(404).json({ error: 'Artisan profile not found.' });
    }

    if (typeof verified === 'boolean') {
      artisan.verified = verified;
    } else {
      artisan.verified = !artisan.verified;
    }

    if (verificationNotes !== undefined) artisan.verificationNotes = String(verificationNotes);
    if (accuracyStatus !== undefined) artisan.accuracyStatus = accuracyStatus;
    if (accuracyNotes !== undefined) artisan.accuracyNotes = String(accuracyNotes);
    if (artisan.verified && artisan.accuracyStatus === 'needs_review') {
      artisan.accuracyStatus = 'accurate';
    }

    await artisan.save();
    return res.json({ artisan });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const deleted = await Artisan.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Artisan profile not found.' });
    }
    return res.json({ message: 'Artisan profile deleted.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
