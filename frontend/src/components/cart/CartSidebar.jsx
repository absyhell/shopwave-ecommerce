import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { HiOutlineX, HiOutlineTrash, HiOutlineShoppingBag } from 'react-icons/hi'
import { setCartSidebar } from '../../store/slices/uiSlice'
import { selectCart, updateCartItem, removeFromCart } from '../../store/slices/cartSlice'

export default function CartSidebar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, total, totalItems } = useSelector(selectCart)

  const close = () => dispatch(setCartSidebar(false))

  const handleCheckout = () => {
    close()
    navigate('/checkout')
  }

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fade-in"
        onClick={close} />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-dark-800 border-l border-white/5 z-50 flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <HiOutlineShoppingBag className="w-5 h-5 text-primary-400" />
            <h2 className="text-lg font-display font-bold text-white">
              Cart <span className="text-gray-400 text-sm font-normal">({totalItems} items)</span>
            </h2>
          </div>
          <button onClick={close} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-4 px-6 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="w-20 h-20 bg-dark-700 rounded-full flex items-center justify-center">
                <HiOutlineShoppingBag className="w-8 h-8 text-gray-600" />
              </div>
              <div>
                <p className="text-white font-semibold">Your cart is empty</p>
                <p className="text-gray-400 text-sm mt-1">Discover amazing products to add</p>
              </div>
              <Link to="/products" onClick={close}
                className="btn-primary text-sm">
                Start Shopping
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 p-3 bg-dark-700/50 rounded-xl border border-white/5">
                {/* Image */}
                <Link to={`/products/${item.productSlug}`} onClick={close}
                  className="w-16 h-16 bg-dark-600 rounded-lg overflow-hidden flex-shrink-0">
                  {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><HiOutlineShoppingBag className="w-6 h-6 text-gray-600" /></div>
                  }
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.productSlug}`} onClick={close}
                    className="text-sm font-medium text-white hover:text-primary-400 transition-colors line-clamp-1">
                    {item.productName}
                  </Link>
                  <p className="text-primary-400 font-semibold text-sm mt-0.5">
                    {formatPrice(item.price)}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    {/* Qty controls */}
                    <div className="flex items-center gap-2 bg-dark-600 rounded-lg p-0.5">
                      <button
                        onClick={() => dispatch(item.quantity === 1
                          ? removeFromCart(item.id)
                          : updateCartItem({ itemId: item.id, quantity: item.quantity - 1 })
                        )}
                        className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                        {item.quantity === 1 ? <HiOutlineTrash className="w-3.5 h-3.5" /> : '−'}
                      </button>
                      <span className="text-white text-sm font-semibold w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => dispatch(updateCartItem({ itemId: item.id, quantity: item.quantity + 1 }))}
                        disabled={item.quantity >= item.stockQuantity}
                        className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-white disabled:opacity-40 transition-colors">
                        +
                      </button>
                    </div>

                    <span className="text-sm font-bold text-white">{formatPrice(item.subtotal)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-white/5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-xl font-display font-bold text-white">{formatPrice(total)}</span>
            </div>
            <p className="text-xs text-gray-500">Shipping & taxes calculated at checkout</p>
            <button onClick={handleCheckout} className="btn-primary w-full">
              Proceed to Checkout
            </button>
            <Link to="/cart" onClick={close}
              className="btn-secondary w-full text-center block">
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
