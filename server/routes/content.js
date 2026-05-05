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
    cb(null, `content-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.webm', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('不支持的文件格式'));
  }
});

router.get('/', (req, res) => {
  res.json(db.getContentList());
});

router.get('/:id', (req, res) => {
  const item = db.getContent(req.params.id);
  if (!item) return res.status(404).json({ error: '内容不存在' });
  res.json(item);
});

router.post('/', upload.single('media'), (req, res) => {
  const { type, title, body, link_url, sort_order } = req.body;
  const media_url = req.file ? `/uploads/${req.file.filename}` : '';
  const item = db.createContent({ type, title: title || '', body: body || '', media_url, link_url: link_url || '', sort_order: Number(sort_order) || 0 });
  res.status(201).json(item);
});

router.put('/:id', upload.single('media'), (req, res) => {
  const existing = db.getContent(req.params.id);
  if (!existing) return res.status(404).json({ error: '内容不存在' });

  const { type, title, body, link_url, sort_order } = req.body;
  const media_url = req.file ? `/uploads/${req.file.filename}` : existing.media_url;

  const updates = { media_url };
  if (type !== undefined) updates.type = type;
  if (title !== undefined) updates.title = title;
  if (body !== undefined) updates.body = body;
  if (link_url !== undefined) updates.link_url = link_url;
  if (sort_order !== undefined) updates.sort_order = Number(sort_order);

  const item = db.updateContent(req.params.id, updates);
  res.json(item);
});

router.delete('/:id', (req, res) => {
  const existing = db.getContent(req.params.id);
  if (!existing) return res.status(404).json({ error: '内容不存在' });

  if (existing.media_url) {
    const filePath = path.join(__dirname, '..', existing.media_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  db.deleteContent(req.params.id);
  res.json({ success: true });
});

module.exports = router;
