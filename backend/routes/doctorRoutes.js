const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/doctors - Public
router.get('/', async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/doctors/:id - Doctor only (toggle isAvailable)
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    doctor.isAvailable =
      typeof req.body?.isAvailable === 'boolean'
        ? req.body.isAvailable
        : !doctor.isAvailable;

    await doctor.save();

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
