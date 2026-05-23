import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { HiStar, HiOutlineStar, HiHeart, HiOutlineHeart, HiOutlineShoppingBag, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh, HiArrowLeft, HiChevronLeft, HiChevronRight } from 'react-icons/hi'
import { productAPI, reviewAPI } from '../services'
import { addToCart } from '../store/slices/cartSlice'
import { toggleWishlist, selectIsWishlisted } from '../store/slices/wishlistSlice'
import { selectIsLoggedIn, selectUser } from '../store/slices/authSlice'
import { ProductCardSkeleton } from '../components/common/Skeletons'
import ProductCard from '../components/product/ProductCard'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { slug } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const user = useSelector(selectUser)

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)
  const [activeTab, setActiveTab] = useState('description')
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  const isWishlisted = useSelector(selectIsWishlisted(product?.id))

  useEffect(() => {
    window.scrollTo(0, 0)
    setLoading(true)
    productAPI.getBySlug(slug).then(({ data }) => {
      const p = data.data
      setProduct(p)
      setActiveImage(0)
      if (p.category?.id) {
        productAPI.getByCategory(p.category.id, { size: 4 })
          .then(r => setRelated(r.data.data?.content?.filter(x => x.id !== p.id).slice(0, 4) || []))
          .catch(() => {})
      }
      reviewAPI.getForProduct(p.id, { size: 5 }).then(r => setReviews(r.data.data?.content || [])).catch(() => {})
    }).catch(() => navigate('/products')).finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = async () => {
    if (!isLoggedIn) { navigate('/login'); return }
    setAddingToCart(true)
    await dispatch(addToCart({ productId: product.id, quantity }))
    setAddingToCart(false)
  }

  const handleWishlist = () => {
    if (!isLoggedIn) { navigate('/login'); return }
    dispatch(toggleWishlist(product.id))
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { navigate('/login'); return }
    setSubmittingReview(true)
    try {
      await reviewAPI.create(product.id, reviewForm)
      toast.success('Review submitted!')
      const r = await reviewAPI.getForProduct(product.id, { size: 5 })
      setReviews(r.data.data?.content || [])
      setReviewForm({ rating: 5, title: '', comment: '' })
    } catch { toast.error('Failed to submit review') }
    finally { setSubmittingReview(false) }
  }

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`

  if (loading) return (
    <div className="page-container py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square skeleton rounded-2xl" />
        <div className="space-y-5">
          {[100, 60, 80, 40, 60].map((w, i) => <div key={i} className={`h-6 skeleton rounded w-${w === 100 ? 'full' : w + '%'}`} style={{ width: `${w}%` }} />)}
        </div>
      </div>
    </div>
  )

  if (!product) return null

  const images = product.images?.length ? product.images : [{ imageUrl: null }]
  const discount = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100) : null

  return (
    <div className="page-container py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-white transition-colors">Products</Link>
        <span>/</span>
        {product.category && <><Link to={`/categories/${product.category.id}`} className="hover:text-white transition-colors">{product.category.name}</Link><span>/</span></>}
        <span className="text-white truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div>
          <div className="relative aspect-square bg-dark-700 rounded-2xl overflow-hidden mb-4 group">
            {images[activeImage]?.imageUrl
              ? <img src={images[activeImage].imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              : <div className="w-full h-full flex items-center justify-center"><HiOutlineShoppingBag className="w-24 h-24 text-gray-600" /></div>
            }
            {discount && <span className="absolute top-4 left-4 bg-primary-500 text-white font-bold text-sm px-3 py-1 rounded-full">-{discount}%</span>}
            {images.length > 1 && (
              <>
                <button onClick={() => setActiveImage(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-800/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <HiChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button onClick={() => setActiveImage(i => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-800/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <HiChevronRight className="w-5 h-5 text-white" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  {img.imageUrl ? <img src={img.imageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-dark-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && <p className="text-primary-400 text-sm font-semibold uppercase tracking-wider mb-2">{product.brand}</p>}
          <h1 className="text-3xl font-display font-bold text-white mb-3">{product.name}</h1>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex">{[1,2,3,4,5].map(i => <HiStar key={i} className={`w-5 h-5 ${i <= Math.round(product.averageRating) ? 'text-yellow-400' : 'text-gray-600'}`} />)}</div>
              <span className="text-gray-400 text-sm">{product.averageRating?.toFixed(1)} ({product.reviewCount} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-display font-bold text-white">{formatPrice(product.price)}</span>
            {product.comparePrice > product.price && (
              <>
                <span className="text-xl text-gray-500 line-through">{formatPrice(product.comparePrice)}</span>
                <span className="badge badge-primary text-sm">{discount}% off</span>
              </>
            )}
          </div>

          <p className="text-gray-300 leading-relaxed mb-6">{product.shortDescription || product.description?.slice(0, 200)}</p>

          {/* Stock */}
          <div className="mb-6">
            {product.inStock
              ? product.lowStock
                ? <span className="badge badge-warning">Only {product.stockQuantity} left</span>
                : <span className="badge badge-success">In Stock</span>
              : <span className="badge badge-danger">Out of Stock</span>
            }
          </div>

          {/* Quantity */}
          {product.inStock && (
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-gray-400">Quantity:</span>
              <div className="flex items-center gap-3 bg-dark-700 border border-white/10 rounded-xl px-4 py-2">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="text-gray-400 hover:text-white transition-colors w-6 text-xl">−</button>
                <span className="text-white font-semibold w-8 text-center">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stockQuantity, q + 1))} className="text-gray-400 hover:text-white transition-colors w-6 text-xl">+</button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mb-8">
            <button onClick={handleAddToCart} disabled={!product.inStock || addingToCart}
              className="btn-primary flex-1 flex items-center justify-center gap-2 py-4 text-base">
              <HiOutlineShoppingBag className="w-5 h-5" />
              {addingToCart ? 'Adding...' : !product.inStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={handleWishlist}
              className={`w-14 h-14 rounded-xl border flex items-center justify-center transition-all ${isWishlisted ? 'bg-primary-500/20 border-primary-500/50 text-primary-400' : 'border-white/10 text-gray-400 hover:text-primary-400 hover:border-primary-500/50'}`}>
              {isWishlisted ? <HiHeart className="w-6 h-6" /> : <HiOutlineHeart className="w-6 h-6" />}
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-6">
            {[
              { icon: HiOutlineTruck, text: 'Free Delivery above ₹999' },
              { icon: HiOutlineShieldCheck, text: 'Secure Payment' },
              { icon: HiOutlineRefresh, text: '30-Day Returns' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center text-center gap-2 p-3 bg-dark-700/50 rounded-xl">
                <Icon className="w-5 h-5 text-primary-400" />
                <span className="text-xs text-gray-400">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-12">
        <div className="flex gap-1 border-b border-white/5 mb-8">
          {['description', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px ${activeTab === tab ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-white'}`}>
              {tab} {tab === 'reviews' && `(${reviews.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose prose-invert max-w-none">
            <div className="text-gray-300 leading-relaxed whitespace-pre-line">{product.description}</div>
            {product.sku && <p className="text-gray-400 text-sm mt-6">SKU: <span className="text-white">{product.sku}</span></p>}
            {product.weight && <p className="text-gray-400 text-sm">Weight: <span className="text-white">{product.weight}kg</span></p>}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-8">
            {reviews.map(r => (
              <div key={r.id} className="card p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {r.userName?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{r.userName}</p>
                      {r.verifiedPurchase && <span className="text-xs text-green-400">✓ Verified Purchase</span>}
                    </div>
                  </div>
                  <div className="flex">{[1,2,3,4,5].map(i => <HiStar key={i} className={`w-4 h-4 ${i <= r.rating ? 'text-yellow-400' : 'text-gray-600'}`} />)}</div>
                </div>
                <p className="font-semibold text-white mb-1">{r.title}</p>
                <p className="text-gray-300 text-sm">{r.comment}</p>
              </div>
            ))}

            {isLoggedIn && (
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Write a Review</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Rating</label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(i => (
                        <button type="button" key={i} onClick={() => setReviewForm(f => ({ ...f, rating: i }))}>
                          <HiStar className={`w-7 h-7 transition-colors ${i <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-600 hover:text-yellow-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Review title" className="input-field" required />
                  <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                    placeholder="Share your experience..." rows={4} className="input-field resize-none" required />
                  <button type="submit" disabled={submittingReview} className="btn-primary">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="section-heading mb-6">You May Also <span className="gradient-text">Like</span></h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
