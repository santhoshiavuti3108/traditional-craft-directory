const express = require('express');
const Category = require('../models/Category');
const Region = require('../models/Region');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/taxonomy - Public categories & regions for filters and forms
router.get('/', async (_req, res, next) => {
  try {
    const [categories, regions] = await Promise.all([
      Category.find({ isActive: true }).sort({ name: 1 }).lean(),
      Region.find({ isActive: true }).sort({ state: 1 }).lean()
    ]);

    res.json({ categories, regions });
  } catch (err) {
    next(err);
  }
});

// Admin Category endpoints
router.get('/categories/all', requireAdminAuth, async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', requireAdminAuth, async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const category = await Category.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });
    return res.status(201).json({ category });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A craft category with this name already exists.' });
    }
    return next(err);
  }
});

router.put('/categories/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json({ category });
  } catch (err) {
    return next(err);
  }
});

router.delete('/categories/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json({ message: 'Category deleted.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

// Admin Region endpoints
router.get('/regions/all', requireAdminAuth, async (_req, res, next) => {
  try {
    const regions = await Region.find().sort({ state: 1 }).lean();
    res.json({ regions });
  } catch (err) {
    next(err);
  }
});

router.post('/regions', requireAdminAuth, async (req, res, next) => {
  try {
    const { state, culturalZone, keyClusters, description, isActive } = req.body;
    if (!state || !state.trim()) {
      return res.status(400).json({ error: 'State / Region name is required.' });
    }
    const clustersArray = Array.isArray(keyClusters)
      ? keyClusters
      : typeof keyClusters === 'string'
      ? keyClusters.split(',').map((c) => c.trim()).filter(Boolean)
      : [];

    const region = await Region.create({
      state: state.trim(),
      culturalZone: culturalZone ? culturalZone.trim() : 'India',
      keyClusters: clustersArray,
      description: description ? description.trim() : '',
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });
    return res.status(201).json({ region });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This state/region already exists.' });
    }
    return next(err);
  }
});

router.put('/regions/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.keyClusters === 'string') {
      payload.keyClusters = payload.keyClusters
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
    }
    const region = await Region.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    if (!region) {
      return res.status(404).json({ error: 'Region not found.' });
    }
    return res.json({ region });
  } catch (err) {
    return next(err);
  }
});

router.delete('/regions/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const deleted = await Region.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Region not found.' });
    }
    return res.json({ message: 'Region deleted.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
