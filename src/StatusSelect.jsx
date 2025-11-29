import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function StatusSelect ({
  orderId,
  currentStatus,
  onStatusChange
}) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(currentStatus)

  useEffect(() => {
    setStatus(currentStatus)
  }, [currentStatus])

  async function updateStatus (newStatus) {
    setLoading(true)
    setStatus(newStatus)

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    setLoading(false)

    if (error) {
      alert('Помилка при зміні статусу')
      return setStatus(currentStatus)
    }

    onStatusChange(newStatus)
  }

  return (
    <div className='flex items-center gap-3'>
      <label className='text-xs font-semibold uppercase text-gray-500'>
        Статус:
      </label>

      <select
        value={status}
        onChange={e => updateStatus(e.target.value)}
        disabled={loading}
        className='px-3 py-2 bg-white border border-amber-200 rounded-xl shadow-sm text-sm focus:ring-2 focus:ring-amber-400 outline-none'
      >
        <option value='Новий'>Новий</option>
        <option value='Оброблено'>Оброблено</option>
        <option value='Сплачено'>Сплачено</option>
        <option value='Зібрано'>Зібрано</option>
        <option value='Відправлено'>Відправлено</option>
      </select>

      {loading && <span className='text-xs text-gray-400'>Зберігаємо…</span>}
    </div>
  )
}
