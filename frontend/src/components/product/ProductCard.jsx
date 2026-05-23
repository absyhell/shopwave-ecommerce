import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { HiOutlineHeart, HiHeart, HiOutlineShoppingBag, HiStar } from 'react-icons/hi'
import { addToCart } from '../../store/slices/cartSlice'
import { toggleWishlist, selectIsWishlisted } from '../../store/slices/wishlistSlice'
import { selectIsLoggedIn } from '../../store/slices/authSlice'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const isWishlisted = useSelector(selectIsWishlisted(product.id))
  const [addingToCart, setAddingToCart] = useState(false)
  const [imgError, setImgError] = useState(false)

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { navigate('/login'); return }
    if (!product.inStock) return
    setAddingToCart(true)
    await dispatch(addToCart({ productId: product.id, quantity: 1 }))
    setAddingToCart(false)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    if (!isLoggedIn) { navigate('/login'); return }
    dispatch(toggleWishlist(product.id))
  }

  const discount = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null

  const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`

  return (
    <Link to={`/products/${product.slug}`}
      className="group card flex flex-col animate-fade-in">

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-dark-700">
        {!imgError && product.primaryImageUrl ? (
          <img
            src={product.primaryImageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-600">
            <HiOutlineShoppingBag className="w-12 h-12 text-gray-600" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount && (
            <span className="bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              -{discount}%
            </span>
          )}
          {product.featured && (
            <span className="bg-yellow-500/90 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
              Featured
            </span>
          )}
          {!product.inStock && (
            <span className="bg-gray-600/90 text-gray-200 text-xs font-bold px-2 py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
          <button onClick={handleWishlist}
            className="w-9 h-9 bg-dark-800/90 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center hover:bg-primary-500/20 hover:border-primary-500/50 transition-all">
            {isWishlisted
              ? <HiHeart className="w-4 h-4 text-primary-400" />
              : <HiOutlineHeart className="w-4 h-4 text-gray-300" />
            }
          </button>
        </div>

        {/* Quick add */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button onClick={handleAddToCart} disabled={!product.inStock || addingToCart}
            className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            <HiOutlineShoppingBag className="w-4 h-4" />
            {addingToCart ? 'Adding...' : !product.inStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1 gap-1">
        {product.brand && (
          <p className="text-xs text-primary-400 font-medium uppercase tracking-wider">{product.brand}</p>
        )}
        <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-primary-400 transition-colors leading-snug">
          {product.name}
        </h3>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="flex">
              {[1,2,3,4,5].map(i => (
                <HiStar key={i} className={`w-3.5 h-3.5 ${i <= Math.round(product.averageRating) ? 'text-yellow-400' : 'text-gray-600'}`} />
              ))}
            </div>
            <span className="text-xs text-gray-400">({product.reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mt-auto pt-2">
          <span className="text-base font-bold text-white">{formatPrice(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-sm text-gray-500 line-through">{formatPrice(product.comparePrice)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
