const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const { from, to } = req.query;
  const slots = db.getSlots(from, to);

  // Enrich with booking info
  const enriched = slots.map(slot => {
    const booking = slot.is_booked
      ? db.getBookings().find(b => b.slot_id === slot.id && b.status !== 'cancelled')
      : null;
    return {
      ...slot,
      booking_info: booking ? { id: booking.id, customer_name: booking.customer_name, status: booking.status } : null
    };
  });

  res.json(enriched);
});

router.post('/', (req, res) => {
  const { date, start_time, end_time } = req.body;
  if (!date || !start_time || !end_time) {
    return res.status(400).json({ error: '请填写完整的时段信息' });
  }

  const result = db.createSlot({ date, start_time, end_time });
  if (result.error) return res.status(409).json(result);
  res.status(201).json(result);
});

router.post('/batch', (req, res) => {
  const { slots } = req.body;
  if (!Array.isArray(slots) || slots.length === 0) {
    return res.status(400).json({ error: '请提供时段列表' });
  }
  const created = db.batchCreateSlots(slots);
  res.status(201).json(created);
});

router.delete('/:id', (req, res) => {
  const result = db.deleteSlot(req.params.id);
  if (result.error) {
    const status = result.error.includes('已被预约') ? 409 : 404;
    return res.status(status).json(result);
  }
  res.json(result);
});

module.exports = router;
