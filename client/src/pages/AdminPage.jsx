import { useState, useEffect, useCallback } from 'react'
import {
  getProfile, updateProfile, uploadAvatar,
  getContentList, createContent, updateContent, deleteContent,
  getSlots, createSlot, batchCreateSlots, deleteSlot,
  getBookings, updateBookingStatus,
  getSettings, uploadPaymentQR
} from '../services/api'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState(null)
  const [contents, setContents] = useState([])
  const [slots, setSlots] = useState([])
  const [bookings, setBookings] = useState([])
  const [paymentQR, setPaymentQR] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [p, c, s, b, settings] = await Promise.all([
        getProfile(), getContentList(), getSlots(), getBookings(), getSettings()
      ])
      setProfile(p)
      setContents(c)
      setSlots(s)
      setBookings(b)
      setPaymentQR(settings.payment_qr || '')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-sm font-bold">管</div>
            <h1 className="text-lg font-bold text-gray-800">管理后台</h1>
          </div>
          <a href="/" className="text-sm text-gray-500 hover:text-primary transition-colors">← 返回首页</a>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-4">
        <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm">
          {[
            { key: 'profile', label: '个人简介' },
            { key: 'content', label: '内容管理' },
            { key: 'slots', label: '时段管理' },
            { key: 'bookings', label: '预约记录' },
            { key: 'settings', label: '支付设置' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === 'profile' && (
          <ProfileEditor profile={profile} setProfile={setProfile} />
        )}
        {activeTab === 'content' && (
          <ContentManager contents={contents} setContents={setContents} />
        )}
        {activeTab === 'slots' && (
          <SlotManager slots={slots} setSlots={setSlots} />
        )}
        {activeTab === 'bookings' && (
          <BookingManager bookings={bookings} setBookings={setBookings} />
        )}
        {activeTab === 'settings' && (
          <PaymentSettings paymentQR={paymentQR} setPaymentQR={setPaymentQR} />
        )}
      </main>
    </div>
  )
}

// ==================== Profile Editor ====================
function ProfileEditor({ profile, setProfile }) {
  const [form, setForm] = useState({ ...profile })
  const [saving, setSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)

  useEffect(() => {
    if (profile) setForm({ ...profile })
  }, [profile])

  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await updateProfile(form)
      setProfile(updated)
      alert('保存成功')
    } catch (err) {
      alert('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarUploading(true)
    try {
      const result = await uploadAvatar(file)
      setProfile({ ...profile, avatar: result.avatar })
      setForm({ ...form, avatar: result.avatar })
    } catch (err) {
      alert('上传失败')
    } finally {
      setAvatarUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
      <h2 className="text-lg font-bold text-gray-800">编辑个人简介</h2>

      {/* Avatar */}
      <div className="flex items-center gap-4">
        {form.avatar ? (
          <img src={form.avatar} alt="" className="w-20 h-20 rounded-xl object-cover" />
        ) : (
          <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 text-2xl">📷</div>
        )}
        <div>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 cursor-pointer hover:bg-gray-200 transition-colors">
            {avatarUploading ? '上传中...' : '上传头像'}
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
          <p className="text-xs text-gray-400 mt-1">支持 JPG、PNG，建议正方形</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">姓名</label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">职称</label>
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">个人简介</label>
        <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={4}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">擅长领域 <span className="text-gray-400 font-normal">（用逗号分隔）</span></label>
        <input value={form.specialties} onChange={e => setForm({ ...form, specialties: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
          placeholder="如：焦虑抑郁, 婚姻家庭, 职场压力" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">教育背景</label>
        <textarea value={form.education} onChange={e => setForm({ ...form, education: e.target.value })} rows={3}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">从业经历</label>
        <textarea value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} rows={3}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none" />
      </div>

      <button onClick={handleSave} disabled={saving}
        className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors disabled:opacity-50">
        {saving ? '保存中...' : '保存修改'}
      </button>
    </div>
  )
}

// ==================== Content Manager ====================
function ContentManager({ contents, setContents }) {
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState({ type: 'text', title: '', body: '', link_url: '', sort_order: 0 })
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)

  const resetForm = () => {
    setForm({ type: 'text', title: '', body: '', link_url: '', sort_order: 0 })
    setFile(null)
    setEditingItem(null)
    setShowForm(false)
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setForm({ type: item.type, title: item.title, body: item.body, link_url: item.link_url, sort_order: item.sort_order })
    setFile(null)
    setShowForm(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingItem) {
        const updated = await updateContent(editingItem.id, form, file)
        setContents(prev => prev.map(c => c.id === updated.id ? updated : c))
      } else {
        const created = await createContent(form, file)
        setContents(prev => [...prev, created])
      }
      resetForm()
    } catch (err) {
      alert(err.response?.data?.error || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定删除这条内容吗？')) return
    try {
      await deleteContent(id)
      setContents(prev => prev.filter(c => c.id !== id))
    } catch (err) {
      alert('删除失败')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">内容管理</h2>
        <button onClick={() => { resetForm(); setShowForm(true) }}
          className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors">
          + 添加内容
        </button>
      </div>

      {/* Content Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-700">{editingItem ? '编辑内容' : '添加内容'}</h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">&times;</button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">类型</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm">
                <option value="text">📝 文章</option>
                <option value="image">🖼️ 图片</option>
                <option value="video">🎬 视频</option>
                <option value="link">🔗 链接</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">标题</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm" />
            </div>

            {(form.type === 'text' || form.type === 'link') && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">{form.type === 'link' ? '链接地址' : '正文内容'}</label>
                {form.type === 'link' ? (
                  <input value={form.link_url} onChange={e => setForm({ ...form, link_url: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
                    placeholder="https://" />
                ) : (
                  <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} rows={5}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none" />
                )}
              </div>
            )}

            {(form.type === 'image' || form.type === 'video') && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  上传{form.type === 'image' ? '图片' : '视频'}
                </label>
                <input type="file" accept={form.type === 'image' ? 'image/*' : 'video/*'}
                  onChange={e => setFile(e.target.files[0])}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm" />
                {editingItem?.media_url && !file && (
                  <p className="text-xs text-gray-400 mt-1">当前文件：{editingItem.media_url}</p>
                )}
              </div>
            )}

            {form.type === 'link' && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">描述（选填）</label>
                <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none" />
              </div>
            )}

            <div className="flex gap-3">
              <button type="submit" disabled={saving}
                className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 text-sm">
                {saving ? '保存中...' : '保存'}
              </button>
              <button type="button" onClick={resetForm}
                className="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors text-sm">
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Content List */}
      {contents.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400">暂无内容</div>
      ) : (
        contents.map(item => (
          <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">
                  {{ text: '文章', image: '图片', video: '视频', link: '链接' }[item.type]}
                </span>
                <span className="text-sm font-medium text-gray-700 truncate">{item.title || '无标题'}</span>
              </div>
              <p className="text-xs text-gray-400 truncate">{item.body?.slice(0, 60) || item.link_url || '—'}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => handleEdit(item)} className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">编辑</button>
              <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">删除</button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

// ==================== Slot Manager ====================
function SlotManager({ slots, setSlots }) {
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [batchMode, setBatchMode] = useState(false)
  const [batchDates, setBatchDates] = useState('')
  const [batchStart, setBatchStart] = useState('09:00')
  const [batchEnd, setBatchEnd] = useState('10:00')
  const [adding, setAdding] = useState(false)

  const handleAddSlot = async () => {
    if (!date) return alert('请选择日期')
    setAdding(true)
    try {
      const slot = await createSlot({ date, start_time: startTime, end_time: endTime })
      setSlots(prev => [...prev, slot].sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time)))
    } catch (err) {
      alert(err.response?.data?.error || '添加失败')
    } finally {
      setAdding(false)
    }
  }

  const handleBatchAdd = async () => {
    if (!batchDates) return alert('请输入日期')
    const dates = batchDates.split(',').map(d => d.trim()).filter(Boolean)
    const newSlots = dates.map(d => ({ date: d, start_time: batchStart, end_time: batchEnd }))
    setAdding(true)
    try {
      const created = await batchCreateSlots(newSlots)
      setSlots(prev => [...prev, ...created].sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time)))
      setBatchDates('')
    } catch (err) {
      alert('批量添加失败')
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定删除此时段吗？')) return
    try {
      await deleteSlot(id)
      setSlots(prev => prev.filter(s => s.id !== id))
    } catch (err) {
      alert(err.response?.data?.error || '删除失败')
    }
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    return `${d.getMonth() + 1}月${d.getDate()}日`
  }

  const groupedSlots = slots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = []
    acc[slot.date].push(slot)
    return acc
  }, {})

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-800">时段管理</h2>

      {/* Add Slot */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setBatchMode(false)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!batchMode ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}
          >单个添加</button>
          <button
            onClick={() => setBatchMode(true)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${batchMode ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}
          >批量添加</button>
        </div>

        {!batchMode ? (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">日期</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">开始</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">结束</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
            </div>
            <button onClick={handleAddSlot} disabled={adding}
              className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50">
              {adding ? '添加中...' : '添加'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">日期（多个用逗号分隔，如 2026-05-10, 2026-05-11）</label>
              <input value={batchDates} onChange={e => setBatchDates(e.target.value)} placeholder="2026-05-10, 2026-05-11, 2026-05-12"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
            </div>
            <div className="flex gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">开始</label>
                <input type="time" value={batchStart} onChange={e => setBatchStart(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">结束</label>
                <input type="time" value={batchEnd} onChange={e => setBatchEnd(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
              </div>
              <button onClick={handleBatchAdd} disabled={adding}
                className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 self-end">
                {adding ? '添加中...' : '批量添加'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Slots List */}
      {Object.keys(groupedSlots).length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400">暂无时段</div>
      ) : (
        Object.entries(groupedSlots).map(([date, dateSlots]) => (
          <div key={date} className="bg-white rounded-xl p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-500 mb-3">{formatDate(date)}</h3>
            <div className="space-y-2">
              {dateSlots.map(slot => (
                <div key={slot.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">{slot.start_time} - {slot.end_time}</span>
                    {slot.is_booked && (
                      <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">
                        已预约 {slot.booking_info?.customer_name && `(${slot.booking_info.customer_name})`}
                      </span>
                    )}
                  </div>
                  {!slot.is_booked && (
                    <button onClick={() => handleDelete(slot.id)} className="text-xs text-red-500 hover:text-red-700">删除</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

// ==================== Booking Manager ====================
function BookingManager({ bookings, setBookings }) {
  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateBookingStatus(id, status)
      setBookings(prev => prev.map(b => b.id === id ? updated : b))
    } catch (err) {
      alert('操作失败')
    }
  }

  const statusConfig = {
    pending: { label: '待确认', bg: 'bg-amber-100', color: 'text-amber-700' },
    confirmed: { label: '已确认', bg: 'bg-green-100', color: 'text-green-700' },
    cancelled: { label: '已取消', bg: 'bg-red-100', color: 'text-red-700' },
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-800">预约记录</h2>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400">暂无预约</div>
      ) : (
        bookings.map(booking => {
          const config = statusConfig[booking.status]
          return (
            <div key={booking.id} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="font-medium text-gray-800">{booking.customer_name}</span>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>{config.label}</span>
                </div>
                <span className="text-xs text-gray-400">{booking.created_at}</span>
              </div>
              <div className="text-sm text-gray-500 space-y-1">
                <p>📅 {booking.date} {booking.start_time} - {booking.end_time}</p>
                {booking.customer_phone && <p>📱 {booking.customer_phone}</p>}
                {booking.customer_email && <p>📧 {booking.customer_email}</p>}
                {booking.customer_note && <p>💬 {booking.customer_note}</p>}
              </div>
              {booking.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleStatusChange(booking.id, 'confirmed')}
                    className="px-3 py-1.5 text-xs bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">确认</button>
                  <button onClick={() => handleStatusChange(booking.id, 'cancelled')}
                    className="px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">取消</button>
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}

// ==================== Payment Settings ====================
function PaymentSettings({ paymentQR, setPaymentQR }) {
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const result = await uploadPaymentQR(file)
      setPaymentQR(result.payment_qr)
    } catch (err) {
      alert('上传失败')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
      <h2 className="text-lg font-bold text-gray-800">支付设置</h2>
      <p className="text-sm text-gray-500">上传您的收款二维码，顾客预约成功后将看到此二维码。</p>

      <div className="flex items-start gap-6">
        <div className="w-48 h-48 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50">
          {paymentQR ? (
            <img src={paymentQR} alt="支付二维码" className="w-full h-full object-contain" />
          ) : (
            <div className="text-center text-gray-400">
              <div className="text-3xl mb-1">📱</div>
              <p className="text-xs">未设置</p>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-medium cursor-pointer hover:bg-primary-dark transition-colors">
            {uploading ? '上传中...' : '上传二维码'}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
          <p className="text-xs text-gray-400">支持 JPG、PNG 格式<br/>建议上传微信/支付宝收款码</p>
        </div>
      </div>
    </div>
  )
}
