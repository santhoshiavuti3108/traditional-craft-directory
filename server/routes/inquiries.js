const express = require('express');
const Inquiry = require('../models/Inquiry');
const Artisan = require('../models/Artisan');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/inquiries - Public Buyer/Researcher direct inquiry to an artisan
router.post('/', async (req, res, next) => {
  try {
    const {
      artisanId,
      senderName,
      senderEmail,
      senderPhone,
      senderOrganization,
      inquiryType,
      message
    } = req.body;

    if (!artisanId || !senderName || !senderEmail || !message) {
      return res.status(400).json({
        error: 'Artisan ID, sender name, email, and inquiry message are required.'
      });
    }

    const artisan = await Artisan.findById(artisanId);
    if (!artisan) {
      return res.status(404).json({ error: 'Target artisan profile was not found.' });
    }

    const inquiry = await Inquiry.create({
      artisan: artisan._id,
      artisanName: artisan.name,
      craftName: artisan.craftName,
      senderName: String(senderName).trim(),
      senderEmail: String(senderEmail).trim(),
      senderPhone: senderPhone ? String(senderPhone).trim() : '',
      senderOrganization: senderOrganization ? String(senderOrganization).trim() : '',
      inquiryType: inquiryType || 'Direct Sourcing / Bulk Order',
      message: String(message).trim()
    });

    await Artisan.findByIdAndUpdate(artisan._id, { $inc: { inquiryCount: 1 } });

    return res.status(201).json({
      message: 'Your inquiry has been recorded and routed directly to the artisan/cooperative contact record.',
      inquiry
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid artisan ID.' });
    }
    return next(err);
  }
});

// Admin inquiry monitoring endpoints
router.get('/', requireAdminAuth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    const inquiries = await Inquiry.find(filter)
      .populate('artisan', 'name craftName region verified')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ count: inquiries.length, inquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAdminAuth, async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (adminNotes !== undefined) updates.adminNotes = String(adminNotes);

    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ inquiry });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
