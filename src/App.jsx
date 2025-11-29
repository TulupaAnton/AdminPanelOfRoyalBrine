import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import StatusSelect from './StatusSelect'

export default function App () {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('active') // "active" | "archive"

  // ====== LOAD ORDERS ======
  useEffect(() => {
    loadOrders()
  }, [mode])

  async function loadOrders () {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('archived', mode === 'archive') // show archive or active
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setOrders(data || [])
    setLoading(false)
  }

  // ====== DELETE ORDER ======
  async function handleDelete (id) {
    const confirmDelete = window.confirm(
      'Вы уверены что хотите удалить этот заказ? Его нельзя будет восстановить.'
    )

    if (!confirmDelete) return

    const numericId = Number(id) // <-- ВАЖНО

    const { error } = await supabase.from('orders').delete().eq('id', numericId) // <-- используем число

    if (error) {
      console.error(error)
      alert('Ошибка при удалении заказа')
      return
    }

    // убираем из интерфейса
    setOrders(prev => prev.filter(o => o.id !== numericId))
  }

  // ====== BADGE COLORS ======
  const badgeStyles = {
    Новий: 'bg-amber-100 text-amber-800',
    Оброблено: 'bg-yellow-100 text-yellow-800',
    Сплачено: 'bg-green-100 text-green-700',
    Зібрано: 'bg-emerald-100 text-emerald-700',
    Відправлено: 'bg-purple-100 text-purple-800'
  }

  return (
    <div className='min-h-screen bg-[#FFFBEB] px-4 py-6'>
      {/* ===== HEADER ===== */}
      <header className='max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6'>
        <h1 className='text-2xl md:text-3xl font-extrabold text-[#78350F]'>
          📦 Royal Brine — {mode === 'active' ? 'Активні замовлення' : 'Архів'}
        </h1>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => setMode('active')}
            className={`px-4 py-2 rounded-xl shadow font-semibold transition ${
              mode === 'active'
                ? 'bg-amber-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Активні
          </button>

          <button
            onClick={() => setMode('archive')}
            className={`px-4 py-2 rounded-xl shadow font-semibold transition ${
              mode === 'archive'
                ? 'bg-amber-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Архів
          </button>

          <button
            onClick={loadOrders}
            className='px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-md transition'
          >
            🔄
          </button>
        </div>
      </header>

      {/* ===== ERROR ===== */}
      {error && (
        <div className='max-w-3xl mx-auto bg-red-100 text-red-700 p-3 rounded-xl mb-4 text-sm'>
          Помилка: {error}
        </div>
      )}

      {/* ===== LOADING ===== */}
      {loading && (
        <p className='max-w-3xl mx-auto text-gray-600'>Завантаження…</p>
      )}

      {/* ===== EMPTY ===== */}
      {!loading && orders.length === 0 && (
        <p className='max-w-3xl mx-auto text-gray-600'>
          {mode === 'active' ? 'Активних замовлень немає' : 'Архів порожній'}
        </p>
      )}

      {/* ===== ORDERS LIST ===== */}
      <div className='max-w-3xl mx-auto space-y-4 pb-10'>
        {orders.map(order => (
          <div
            key={order.id}
            className='bg-white rounded-2xl p-5 shadow-lg border border-amber-100'
          >
            {/* ===== CARD HEADER ===== */}
            <div className='flex flex-wrap justify-between items-start gap-3'>
              <div>
                <h3 className='text-lg font-bold text-gray-900'>
                  {order.order_number || 'Без номера'} — {order.name}
                </h3>
                <p className='text-sm text-gray-500'>
                  Створено: {new Date(order.created_at).toLocaleString()}
                </p>
              </div>

              <div className='text-right'>
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full ${
                    badgeStyles[order.status] || 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {order.status}
                </span>
                <p className='text-[11px] text-gray-400 mt-1'>
                  Поточний статус
                </p>
              </div>
            </div>

            {/* ===== CONTACT INFO ===== */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-4'>
              <div className='text-sm text-gray-700 space-y-1'>
                <p>📞 {order.phone}</p>
                <p>
                  🏙 {order.city}, {order.address}
                </p>
                {order.np_branch && <p>📮 НП: {order.np_branch}</p>}
                <p>
                  🚚 {order.delivery_type} ({order.delivery_day})
                </p>
                <p>💰 {order.total_price} грн</p>
              </div>

              <div className='bg-amber-50 border border-amber-100 p-3 rounded-xl text-sm text-gray-700 max-h-32 overflow-y-auto shadow-inner'>
                <p className='text-[11px] uppercase text-gray-500 font-semibold mb-1'>
                  Товари
                </p>
                <p className='whitespace-pre-wrap leading-relaxed'>
                  {order.cart_items}
                </p>
              </div>
            </div>

            {/* ===== COMMENT ===== */}
            {order.wish && (
              <p className='mt-4 bg-amber-50 text-gray-700 p-3 rounded-xl text-sm border border-amber-100'>
                💬 <span className='font-semibold'>Коментар:</span> {order.wish}
              </p>
            )}

            {/* ===== ACTION BUTTONS ===== */}
            <div className='flex flex-wrap gap-3 mt-4'>
              {/* Change status */}
              <StatusSelect
                orderId={order.id}
                currentStatus={order.status}
                onStatusChange={newStatus => {
                  setOrders(prev =>
                    prev.map(o =>
                      o.id === order.id ? { ...o, status: newStatus } : o
                    )
                  )
                }}
              />

              {/* Archive / Unarchive */}
              {mode === 'active' ? (
                <button
                  onClick={async () => {
                    await supabase
                      .from('orders')
                      .update({ archived: true })
                      .eq('id', order.id)

                    setOrders(prev => prev.filter(o => o.id !== order.id))
                  }}
                  className='px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-semibold rounded-xl shadow-sm transition'
                >
                  🗂 Архівувати
                </button>
              ) : (
                <button
                  onClick={async () => {
                    await supabase
                      .from('orders')
                      .update({ archived: false })
                      .eq('id', order.id)

                    setOrders(prev => prev.filter(o => o.id !== order.id))
                  }}
                  className='px-3 py-2 bg-amber-200 hover:bg-amber-300 text-amber-800 text-sm font-semibold rounded-xl shadow-sm transition'
                >
                  ↩️ Повернути
                </button>
              )}

              {/* Delete */}
              <button
                onClick={() => handleDelete(order.id)}
                className='px-3 py-2 bg-red-200 hover:bg-red-300 text-red-800 text-sm font-semibold rounded-xl shadow-sm transition'
              >
                🗑 Удалити
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
