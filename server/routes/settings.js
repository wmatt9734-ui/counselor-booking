const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `qr-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('仅支持图片格式'));
  }
});

router.get('/', (req, res) => {
  res.json(db.getSettings());
});

router.get('/:key', (req, res) => {
  res.json(db.getSetting(req.params.key));
});

router.put('/:key', (req, res) => {
  const { value } = req.body;
  res.json(db.setSetting(req.params.key, value || ''));
});

router.post('/payment-qr', upload.single('qr'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请上传二维码图片' });
  const qrUrl = `/uploads/${req.file.filename}`;
  res.json(db.setPaymentQR(qrUrl));
});

module.exports = router;
