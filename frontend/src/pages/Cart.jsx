import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { HiOutlineTrash, HiOutlineShoppingBag, HiArrowRight } from 'react-icons/hi'
import { selectCart, updateCartItem, removeFromCart, clearCart } from '../store/slices/cartSlice'

export default function Cart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, subtotal, total, totalItems } = useSelector(selectCart)

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`
  const shipping = subtotal >= 999 ? 0 : 49
  const tax = ((subtotal + shipping) * 0.18).toFixed(2)
  const grandTotal = (parseFloat(subtotal) + shipping + parseFloat(tax)).toFixed(2)

  if (items.length === 0) return (
    <div className="page-container py-20 flex flex-col items-center text-center">
      <div className="w-24 h-24 bg-dark-700 rounded-full flex items-center justify-center mb-6">
        <HiOutlineShoppingBag className="w-10 h-10 text-gray-600" />
      </div>
      <h2 className="text-2xl font-display font-bold text-white mb-3">Your cart is empty</h2>
      <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
      <Link to="/products" className="btn-primary">Start Shopping</Link>
    </div>
  )

  return (
    <div className="page-container py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-white">Shopping Cart <span className="text-gray-400 font-normal text-xl">({totalItems})</span></h1>
        <button onClick={() => dispatch(clearCart())} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1 transition-colors">
          <HiOutlineTrash className="w-4 h-4" /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.id} className="card p-5 flex gap-5">
              <Link to={`/products/${item.productSlug}`} className="w-24 h-24 bg-dark-600 rounded-xl overflow-hidden flex-shrink-0">
                {item.imageUrl ? <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><HiOutlineShoppingBag className="w-8 h-8 text-gray-600" /></div>}
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.productSlug}`} className="text-white font-semibold hover:text-primary-400 transition-colors line-clamp-2">{item.productName}</Link>
                <p className="text-primary-400 font-bold mt-1">{formatPrice(item.price)}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-3 bg-dark-700 border border-white/10 rounded-xl px-4 py-2">
                    <button onClick={() => dispatch(item.quantity === 1 ? removeFromCart(item.id) : updateCartItem({ itemId: item.id, quantity: item.quantity - 1 }))} className="text-gray-400 hover:text-white w-5 text-lg">{item.quantity === 1 ? <HiOutlineTrash className="w-4 h-4" /> : '−'}</button>
                    <span className="text-white font-semibold w-6 text-center">{item.quantity}</span>
                    <button onClick={() => dispatch(updateCartItem({ itemId: item.id, quantity: item.quantity + 1 }))} disabled={item.quantity >= item.stockQuantity} className="text-gray-400 hover:text-white disabled:opacity-40">+</button>
                  </div>
                  <span className="font-bold text-white">{formatPrice(item.subtotal)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card p-6 h-fit sticky top-20">
          <h3 className="text-lg font-display font-bold text-white mb-5">Order Summary</h3>
          <div className="space-y-3 mb-5">
            {[['Subtotal', formatPrice(subtotal)], ['Shipping', shipping === 0 ? 'FREE' : formatPrice(shipping)], ['GST (18%)', formatPrice(tax)]].map(([label, val]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-400">{label}</span>
                <span className={val === 'FREE' ? 'text-green-400 font-semibold' : 'text-white'}>{val}</span>
              </div>
            ))}
            {subtotal < 999 && <p className="text-xs text-gray-500">Add ₹{(999 - subtotal).toFixed(0)} more for free shipping</p>}
          </div>
          <div className="border-t border-white/5 pt-4 mb-6 flex justify-between">
            <span className="text-white font-semibold">Total</span>
            <span className="text-xl font-display font-bold text-white">{formatPrice(grandTotal)}</span>
          </div>
          <button onClick={() => navigate('/checkout')} className="btn-primary w-full flex items-center justify-center gap-2 py-4">
            Proceed to Checkout <HiArrowRight className="w-5 h-5" />
          </button>
          <Link to="/products" className="block text-center text-gray-400 hover:text-white text-sm mt-4 transition-colors">Continue Shopping</Link>
        </div>
      </div>
    </div>
  )
}
