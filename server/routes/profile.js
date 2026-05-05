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
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('仅支持图片格式 (jpg, png, gif, webp, svg)'));
  }
});

router.get('/', (req, res) => {
  res.json(db.getProfile());
});

router.put('/', (req, res) => {
  const { name, title, bio, specialties, education, experience } = req.body;
  const profile = db.updateProfile({ name, title, bio, specialties: specialties || '', education: education || '', experience: experience || '' });
  res.json(profile);
});

router.post('/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请上传图片' });
  const avatarUrl = `/uploads/${req.file.filename}`;
  const profile = db.setAvatar(avatarUrl);
  res.json({ avatar: profile.avatar });
});

module.exports = router;
