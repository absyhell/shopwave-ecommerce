import { useState, useEffect } from 'react'
import { HiOutlineSearch, HiOutlineEye, HiOutlineChevronDown } from 'react-icons/hi'
import { orderAPI } from '../../services'
import { TableSkeleton } from '../../components/common/Skeletons'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED']
const STATUS_COLORS = { PENDING:'badge-warning', CONFIRMED:'badge-info', PROCESSING:'badge-info', SHIPPED:'badge-primary', DELIVERED:'badge-success', CANCELLED:'badge-danger' }

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data } = await orderAPI.getAllAdmin({ page, size: 15, status: statusFilter || undefined })
      setOrders(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchOrders() }, [page, statusFilter])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus)
      toast.success(`Order status updated to ${newStatus}`)
      fetchOrders()
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed to update status') }
  }

  const formatPrice = (p) => `₹${Number(p||0).toLocaleString('en-IN')}`
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Orders</h1>
          <p className="text-gray-400 text-sm mt-1">Manage and track all customer orders</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order number..." className="input-field pl-12" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0) }} className="input-field w-48">
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {['Order #', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-8"><TableSkeleton rows={6} cols={8} /></td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-16 text-center text-gray-500">No orders found</td></tr>
              ) : orders.map(order => (
                <tr key={order.id} className="border-b border-white/5 hover:bg-white/2 transition-colors group">
                  <td className="px-5 py-4 text-primary-400 font-mono text-sm font-medium">#{order.orderNumber}</td>
                  <td className="px-5 py-4">
                    <p className="text-white text-sm font-medium">{order.userName || 'Customer'}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-400 text-sm">{formatDate(order.createdAt)}</td>
                  <td className="px-5 py-4 text-gray-400 text-sm">{order.itemCount}</td>
                  <td className="px-5 py-4 text-white font-semibold text-sm">{formatPrice(order.totalAmount)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${order.paymentStatus === 'PAID' ? 'badge-success' : order.paymentStatus === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                      className="bg-dark-700 border border-white/10 text-white text-xs rounded-lg px-2 py-1.5 outline-none focus:border-primary-500 cursor-pointer"
                      onClick={e => e.stopPropagation()}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => setSelectedOrder(order)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                      <HiOutlineEye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-white/5">
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${i === page ? 'bg-primary-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white'}`}>{i + 1}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
