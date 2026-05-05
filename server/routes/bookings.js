const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.getBookings());
});

router.post('/', (req, res) => {
  const { slot_id, customer_name, customer_phone, customer_email, customer_note } = req.body;
  if (!slot_id || !customer_name) {
    return res.status(400).json({ error: '请填写姓名和选择时段' });
  }

  const result = db.createBooking({ slot_id, customer_name, customer_phone, customer_email, customer_note });
  if (result.error) {
    const status = result.error.includes('已被预约') ? 409 : 404;
    return res.status(status).json(result);
  }
  res.status(201).json(result);
});

router.patch('/:id', (req, res) => {
  const { status } = req.body;
  if (!['confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: '无效的状态' });
  }

  const result = db.updateBookingStatus(req.params.id, status);
  if (result.error) return res.status(404).json(result);
  res.json(result);
});

module.exports = router;
