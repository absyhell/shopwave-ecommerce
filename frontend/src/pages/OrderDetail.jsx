import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { HiArrowLeft, HiOutlineTruck } from 'react-icons/hi'
import { orderAPI } from '../services'

const STATUS_STEPS = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED']
const STATUS_COLORS = { PENDING:'badge-warning', CONFIRMED:'badge-info', PROCESSING:'badge-info', SHIPPED:'badge-primary', DELIVERED:'badge-success', CANCELLED:'badge-danger' }

export default function OrderDetail() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderAPI.getByNumber(orderNumber).then(({ data }) => setOrder(data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [orderNumber])

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`
  const stepIdx = order ? STATUS_STEPS.indexOf(order.status) : -1

  if (loading) return <div className="page-container py-10"><div className="h-96 skeleton rounded-2xl" /></div>
  if (!order) return <div className="page-container py-20 text-center text-gray-400">Order not found</div>

  return (
    <div className="page-container py-10 max-w-4xl">
      <Link to="/orders" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm">
        <HiArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Order #{order.orderNumber}</h1>
          <p className="text-gray-400 text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</p>
        </div>
        <span className={`badge text-sm py-1.5 px-3 ${STATUS_COLORS[order.status] || 'badge-info'}`}>{order.status}</span>
      </div>

      {/* Status tracker */}
      {!['CANCELLED','REFUNDED','RETURNED'].includes(order.status) && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((s, i) => (
              <div key={s} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${i <= stepIdx ? 'bg-primary-500 border-primary-500' : 'bg-dark-700 border-white/10'}`}>
                    {i < stepIdx ? <span className="text-white text-xs">✓</span> : <span className={`text-xs font-bold ${i === stepIdx ? 'text-white' : 'text-gray-500'}`}>{i+1}</span>}
                  </div>
                  <span className={`text-xs mt-2 capitalize ${i <= stepIdx ? 'text-primary-400' : 'text-gray-500'}`}>{s.toLowerCase()}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 mb-5 transition-all ${i < stepIdx ? 'bg-primary-500' : 'bg-dark-600'}`} />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Items */}
        <div className="md:col-span-2 card p-6">
          <h3 className="font-semibold text-white mb-4">Items Ordered</h3>
          <div className="space-y-4">
            {order.items?.map(item => (
              <div key={item.id} className="flex gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0">
                <div className="w-16 h-16 bg-dark-600 rounded-xl overflow-hidden flex-shrink-0">
                  {item.productImageUrl && <img src={item.productImageUrl} alt={item.productName} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium text-sm">{item.productName}</p>
                  {item.productSku && <p className="text-gray-500 text-xs">SKU: {item.productSku}</p>}
                  <p className="text-gray-400 text-sm mt-1">Qty: {item.quantity} × {formatPrice(item.unitPrice)}</p>
                </div>
                <p className="font-bold text-white flex-shrink-0">{formatPrice(item.totalPrice)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary + Address */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-4">Payment Summary</h3>
            <div className="space-y-2 text-sm">
              {[['Subtotal', formatPrice(order.subtotal)], ['Discount', `-${formatPrice(order.discountAmount)}`], ['Shipping', order.shippingAmount === 0 ? 'FREE' : formatPrice(order.shippingAmount)], ['Tax', formatPrice(order.taxAmount)]].map(([l, v]) => (
                <div key={l} className="flex justify-between"><span className="text-gray-400">{l}</span><span className={v.startsWith('-') ? 'text-green-400' : v === 'FREE' ? 'text-green-400' : 'text-white'}>{v}</span></div>
              ))}
              <div className="border-t border-white/5 pt-2 flex justify-between font-bold"><span className="text-white">Total</span><span className="text-primary-400 text-lg">{formatPrice(order.totalAmount)}</span></div>
            </div>
            {order.couponCode && <p className="text-xs text-green-400 mt-2">Coupon "{order.couponCode}" applied</p>}
          </div>
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><HiOutlineTruck className="w-4 h-4 text-primary-400" /> Delivery Address</h3>
            {order.shippingAddress && (
              <div className="text-sm text-gray-400 space-y-0.5">
                <p className="text-white font-medium">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
            )}
            {order.trackingNumber && <p className="text-primary-400 text-sm mt-3 font-medium">Tracking: {order.trackingNumber}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
