const mongoose = require('mongoose');
const { ALLOWED_SLOTS } = require('../models/Appointment');

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const normalizeDateToUTC = (dateInput) => {
  if (!dateInput) return null;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId',
    });
  }

  const normalizedDate = normalizeDateToUTC(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing appointment date',
    });
  }

  const now = new Date();
  const todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (normalizedDate < todayUTC) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past',
    });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_SLOTS.join(', ')}`,
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${ALLOWED_VISIT_TYPES.join(', ')}`,
    });
  }

  req.normalizedDate = normalizedDate;
  next();
};

module.exports = validateAppointment;
