import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HiOutlineShoppingBag, HiOutlineChevronRight } from 'react-icons/hi'
import { orderAPI } from '../services'

const STATUS_COLORS = {
  PENDING: 'badge-warning', CONFIRMED: 'badge-info', PROCESSING: 'badge-info',
  SHIPPED: 'badge-primary', DELIVERED: 'badge-success', CANCELLED: 'badge-danger',
  REFUNDED: 'badge-danger', RETURNED: 'badge-warning',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    setLoading(true)
    orderAPI.getAll({ page, size: 10 }).then(({ data }) => {
      setOrders(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [page])

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`

  if (loading) return (
    <div className="page-container py-10">
      <div className="h-8 skeleton rounded w-48 mb-8" />
      {Array(4).fill(0).map((_, i) => <div key={i} className="card p-5 mb-4 h-28 skeleton" />)}
    </div>
  )

  return (
    <div className="page-container py-10">
      <h1 className="text-3xl font-display font-bold text-white mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <div className="w-24 h-24 bg-dark-700 rounded-full flex items-center justify-center mb-6">
            <HiOutlineShoppingBag className="w-10 h-10 text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">No orders yet</h3>
          <p className="text-gray-400 mb-8">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order.id} to={`/orders/${order.orderNumber}`}
              className="card p-5 flex items-center gap-5 hover:border-primary-500/30 transition-all group">
              <div className="w-16 h-16 bg-dark-600 rounded-xl overflow-hidden flex-shrink-0">
                {order.primaryImageUrl ? <img src={order.primaryImageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><HiOutlineShoppingBag className="w-7 h-7 text-gray-600" /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-semibold text-white">#{order.orderNumber}</span>
                  <span className={`badge ${STATUS_COLORS[order.status] || 'badge-info'}`}>{order.status}</span>
                </div>
                <p className="text-gray-400 text-sm">{order.itemCount} item{order.itemCount !== 1 ? 's' : ''} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-white text-lg">{formatPrice(order.totalAmount)}</p>
                <HiOutlineChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-400 ml-auto mt-1 transition-colors" />
              </div>
            </Link>
          ))}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} onClick={() => setPage(i)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${i === page ? 'bg-primary-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white border border-white/5'}`}>{i + 1}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
