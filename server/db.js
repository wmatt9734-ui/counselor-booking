const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

// Default data structure
const defaultData = {
  profile: {
    id: 1,
    name: '心理咨询师',
    title: '国家二级心理咨询师',
    bio: '欢迎来到我的咨询空间。我致力于为您提供专业、温暖的心理咨询服务。',
    avatar: '',
    specialties: '',
    education: '',
    experience: ''
  },
  content: [],
  timeSlots: [],
  bookings: [],
  settings: {}
};

// Load data from file
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return { ...defaultData, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load data, using defaults:', e.message);
  }
  return { ...defaultData };
}

// Save data to file
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Initialize
let data = loadData();

// Helper: generate ID
function nextId(items) {
  if (items.length === 0) return 1;
  return Math.max(...items.map(i => i.id)) + 1;
}

// Helper: now timestamp
function now() {
  return new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
}

// ===== Profile =====
function getProfile() {
  return data.profile;
}

function updateProfile(updates) {
  data.profile = { ...data.profile, ...updates };
  saveData(data);
  return data.profile;
}

function setAvatar(url) {
  data.profile.avatar = url;
  saveData(data);
  return data.profile;
}

// ===== Content =====
function getContentList() {
  return data.content.sort((a, b) => a.sort_order - b.sort_order);
}

function getContent(id) {
  return data.content.find(c => c.id === Number(id));
}

function createContent(item) {
  const newItem = {
    id: nextId(data.content),
    type: item.type || 'text',
    title: item.title || '',
    body: item.body || '',
    media_url: item.media_url || '',
    link_url: item.link_url || '',
    sort_order: item.sort_order || 0,
    created_at: now(),
    updated_at: now()
  };
  data.content.push(newItem);
  saveData(data);
  return newItem;
}

function updateContent(id, updates) {
  const idx = data.content.findIndex(c => c.id === Number(id));
  if (idx === -1) return null;
  data.content[idx] = { ...data.content[idx], ...updates, updated_at: now() };
  saveData(data);
  return data.content[idx];
}

function deleteContent(id) {
  data.content = data.content.filter(c => c.id !== Number(id));
  saveData(data);
  return true;
}

// ===== Time Slots =====
function getSlots(from, to) {
  let slots = data.timeSlots;
  if (from && to) {
    slots = slots.filter(s => s.date >= from && s.date <= to);
  } else {
    const today = new Date().toISOString().split('T')[0];
    slots = slots.filter(s => s.date >= today);
  }
  return slots.sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time));
}

function createSlot(slot) {
  // Check conflict
  const conflict = data.timeSlots.find(s =>
    s.date === slot.date &&
    s.is_booked === 0 &&
    !(s.end_time <= slot.start_time || s.start_time >= slot.end_time)
  );
  if (conflict) return { error: '该时段与已有时段冲突' };

  const newSlot = {
    id: nextId(data.timeSlots),
    date: slot.date,
    start_time: slot.start_time,
    end_time: slot.end_time,
    is_booked: false,
    created_at: now()
  };
  data.timeSlots.push(newSlot);
  saveData(data);
  return newSlot;
}

function batchCreateSlots(slots) {
  const results = [];
  for (const slot of slots) {
    const conflict = data.timeSlots.find(s =>
      s.date === slot.date &&
      !(s.end_time <= slot.start_time || s.start_time >= slot.end_time)
    );
    if (!conflict) {
      const newSlot = {
        id: nextId(data.timeSlots),
        date: slot.date,
        start_time: slot.start_time,
        end_time: slot.end_time,
        is_booked: false,
        created_at: now()
      };
      data.timeSlots.push(newSlot);
      results.push(newSlot);
    }
  }
  saveData(data);
  return results;
}

function deleteSlot(id) {
  const slot = data.timeSlots.find(s => s.id === Number(id));
  if (!slot) return { error: '时段不存在' };
  if (slot.is_booked) return { error: '该时段已被预约，无法删除' };
  data.timeSlots = data.timeSlots.filter(s => s.id !== Number(id));
  saveData(data);
  return { success: true };
}

// ===== Bookings =====
function getBookings() {
  return data.bookings
    .map(b => {
      const slot = data.timeSlots.find(s => s.id === b.slot_id);
      return { ...b, ...(slot ? { date: slot.date, start_time: slot.start_time, end_time: slot.end_time } : {}) };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function createBooking(booking) {
  const slot = data.timeSlots.find(s => s.id === Number(booking.slot_id));
  if (!slot) return { error: '时段不存在' };
  if (slot.is_booked) return { error: '该时段已被预约' };

  const newBooking = {
    id: nextId(data.bookings),
    slot_id: Number(booking.slot_id),
    customer_name: booking.customer_name,
    customer_phone: booking.customer_phone || '',
    customer_email: booking.customer_email || '',
    customer_note: booking.customer_note || '',
    status: 'pending',
    created_at: now()
  };
  data.bookings.push(newBooking);

  // Mark slot as booked
  slot.is_booked = true;
  saveData(data);

  return {
    ...newBooking,
    date: slot.date,
    start_time: slot.start_time,
    end_time: slot.end_time,
    payment_qr: data.settings.payment_qr || ''
  };
}

function updateBookingStatus(id, status) {
  const booking = data.bookings.find(b => b.id === Number(id));
  if (!booking) return { error: '预约不存在' };

  booking.status = status;

  // If cancelled, free up the slot
  if (status === 'cancelled') {
    const slot = data.timeSlots.find(s => s.id === booking.slot_id);
    if (slot) slot.is_booked = false;
  }

  saveData(data);

  const slot = data.timeSlots.find(s => s.id === booking.slot_id);
  return {
    ...booking,
    ...(slot ? { date: slot.date, start_time: slot.start_time, end_time: slot.end_time } : {})
  };
}

// ===== Settings =====
function getSettings() {
  return data.settings;
}

function getSetting(key) {
  return { value: data.settings[key] || '' };
}

function setSetting(key, value) {
  data.settings[key] = value;
  saveData(data);
  return { key, value };
}

function setPaymentQR(url) {
  data.settings.payment_qr = url;
  saveData(data);
  return { payment_qr: url };
}

module.exports = {
  getProfile, updateProfile, setAvatar,
  getContentList, getContent, createContent, updateContent, deleteContent,
  getSlots, createSlot, batchCreateSlots, deleteSlot,
  getBookings, createBooking, updateBookingStatus,
  getSettings, getSetting, setSetting, setPaymentQR
};
