import { useState, useEffect } from 'react'
import { getProfile, getContentList, getSlots, createBooking } from '../services/api'

export default function PublicPage() {
  const [profile, setProfile] = useState(null)
  const [contents, setContents] = useState([])
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)

  // Booking state
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentQR, setPaymentQR] = useState('')
  const [bookingForm, setBookingForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_note: '',
  })
  const [submitting, setSubmitting] = useState(false)

  // Active tab
  const [activeTab, setActiveTab] = useState('profile')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [profileData, contentData, slotsData] = await Promise.all([
        getProfile(),
        getContentList(),
        getSlots(),
      ])
      setProfile(profileData)
      setContents(contentData)
      setSlots(slotsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleBookSlot = (slot) => {
    setSelectedSlot(slot)
    setShowBookingModal(true)
  }

  const handleSubmitBooking = async (e) => {
    e.preventDefault()
    if (!bookingForm.customer_name.trim()) return

    setSubmitting(true)
    try {
      const result = await createBooking({
        slot_id: selectedSlot.id,
        ...bookingForm,
      })
      setShowBookingModal(false)
      setPaymentQR(result.payment_qr)
      setShowPaymentModal(true)
      setBookingForm({ customer_name: '', customer_phone: '', customer_email: '', customer_note: '' })
      // Refresh slots
      const slotsData = await getSlots()
      setSlots(slotsData)
    } catch (err) {
      alert(err.response?.data?.error || '预约失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  // Group slots by date
  const groupedSlots = slots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = []
    acc[slot.date].push(slot)
    return acc
  }, {})

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {profile?.avatar ? (
              <img src={profile.avatar} alt="" className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                {profile?.name?.[0] || '咨'}
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold text-gray-800 leading-tight">{profile?.name || '心理咨询师'}</h1>
              <p className="text-xs text-gray-400">{profile?.title || ''}</p>
            </div>
          </div>
          <a
            href="/admin"
            className="text-xs text-gray-400 hover:text-primary transition-colors"
          >
            管理后台
          </a>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="max-w-4xl mx-auto px-4 mt-4">
        <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm">
          {[
            { key: 'profile', label: '关于我', icon: '👤' },
            { key: 'content', label: '内容专栏', icon: '📝' },
            { key: 'booking', label: '预约咨询', icon: '📅' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary text-white shadow-md shadow-primary/25'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="mr-1.5">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-primary via-purple-500 to-pink-400"></div>
              <div className="px-6 pb-6 -mt-12">
                <div className="flex items-end gap-4 mb-4">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="" className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg" />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold text-3xl border-4 border-white shadow-lg">
                      {profile?.name?.[0] || '咨'}
                    </div>
                  )}
                  <div className="pb-1">
                    <h2 className="text-2xl font-bold text-gray-800">{profile?.name}</h2>
                    <p className="text-primary font-medium">{profile?.title}</p>
                  </div>
                </div>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{profile?.bio || '暂无简介'}</p>
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile?.specialties && (
                <div className="bg-white rounded-xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">擅长领域</h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.specialties.split(/[,，、\n]/).filter(Boolean).map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-indigo-50 text-primary rounded-full text-sm">{s.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {profile?.education && (
                <div className="bg-white rounded-xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">教育背景</h3>
                  <p className="text-gray-600 text-sm whitespace-pre-wrap">{profile.education}</p>
                </div>
              )}
              {profile?.experience && (
                <div className="bg-white rounded-xl p-5 shadow-sm md:col-span-2">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">从业经历</h3>
                  <p className="text-gray-600 text-sm whitespace-pre-wrap">{profile.experience}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="space-y-4 animate-in">
            {contents.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-gray-400">暂无内容，敬请期待</p>
              </div>
            ) : (
              contents.map(item => (
                <ContentCard key={item.id} item={item} />
              ))
            )}
          </div>
        )}

        {/* Booking Tab */}
        {activeTab === 'booking' && (
          <div className="space-y-6 animate-in">
            {/* Info Banner */}
            <div className="bg-gradient-to-r from-primary to-purple-600 rounded-2xl p-6 text-white">
              <h2 className="text-xl font-bold mb-2">预约咨询</h2>
              <p className="text-white/80 text-sm">选择合适的时间段，填写您的信息即可完成预约。预约成功后请扫码支付。</p>
            </div>

            {/* Available Slots */}
            {Object.keys(groupedSlots).length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-4xl mb-3">📅</div>
                <p className="text-gray-400">暂无可用时段，请稍后再来</p>
              </div>
            ) : (
              Object.entries(groupedSlots).map(([date, dateSlots]) => (
                <div key={date} className="bg-white rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 mb-3">{formatDate(date)}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {dateSlots.map(slot => (
                      <button
                        key={slot.id}
                        disabled={slot.is_booked}
                        onClick={() => handleBookSlot(slot)}
                        className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                          slot.is_booked
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed line-through'
                            : 'bg-indigo-50 text-primary hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/25 cursor-pointer'
                        }`}
                      >
                        {slot.start_time} - {slot.end_time}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Booking Modal */}
      {showBookingModal && selectedSlot && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowBookingModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800">预约信息</h3>
                <button onClick={() => setShowBookingModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
              </div>

              <div className="bg-indigo-50 rounded-xl p-3 mb-5 text-center">
                <p className="text-sm text-gray-500">预约时段</p>
                <p className="text-primary font-bold">{formatDate(selectedSlot.date)} {selectedSlot.start_time} - {selectedSlot.end_time}</p>
              </div>

              <form onSubmit={handleSubmitBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">姓名 *</label>
                  <input
                    type="text"
                    required
                    value={bookingForm.customer_name}
                    onChange={e => setBookingForm({ ...bookingForm, customer_name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="请输入您的姓名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">手机号</label>
                  <input
                    type="tel"
                    value={bookingForm.customer_phone}
                    onChange={e => setBookingForm({ ...bookingForm, customer_phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="请输入手机号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">邮箱</label>
                  <input
                    type="email"
                    value={bookingForm.customer_email}
                    onChange={e => setBookingForm({ ...bookingForm, customer_email: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="请输入邮箱地址"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">备注</label>
                  <textarea
                    value={bookingForm.customer_note}
                    onChange={e => setBookingForm({ ...bookingForm, customer_note: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm resize-none"
                    placeholder="想咨询的问题或备注信息（选填）"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-gradient-to-r from-primary to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? '提交中...' : '确认预约'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Payment QR Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowPaymentModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl text-center" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">预约成功！</h3>
              <p className="text-gray-500 text-sm mb-5">请扫描下方二维码完成支付，以确认您的预约。</p>

              {paymentQR ? (
                <img src={paymentQR} alt="支付二维码" className="w-48 h-48 mx-auto rounded-xl border border-gray-100 mb-4 object-contain" />
              ) : (
                <div className="w-48 h-48 mx-auto rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center mb-4">
                  <p className="text-gray-400 text-sm">咨询师尚未设置<br/>支付二维码</p>
                </div>
              )}

              <button
                onClick={() => setShowPaymentModal(false)}
                className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-all"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Content Card Component
function ContentCard({ item }) {
  const typeConfig = {
    text: { icon: '📝', label: '文章', bg: 'bg-blue-50', color: 'text-blue-600' },
    image: { icon: '🖼️', label: '图片', bg: 'bg-green-50', color: 'text-green-600' },
    video: { icon: '🎬', label: '视频', bg: 'bg-red-50', color: 'text-red-600' },
    link: { icon: '🔗', label: '链接', bg: 'bg-purple-50', color: 'text-purple-600' },
  }

  const config = typeConfig[item.type] || typeConfig.text

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Media */}
      {item.type === 'image' && item.media_url && (
        <img src={item.media_url} alt={item.title} className="w-full h-64 object-cover" />
      )}
      {item.type === 'video' && item.media_url && (
        <video src={item.media_url} controls className="w-full h-64 object-cover" />
      )}

      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
            {config.icon} {config.label}
          </span>
        </div>

        {item.title && <h3 className="text-lg font-bold text-gray-800 mb-2">{item.title}</h3>}

        {item.body && (
          <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap line-clamp-4">{item.body}</p>
        )}

        {item.type === 'link' && item.link_url && (
          <a
            href={item.link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-3 text-primary text-sm font-medium hover:underline"
          >
            查看链接 →
          </a>
        )}
      </div>
    </div>
  )
}
