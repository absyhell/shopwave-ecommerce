import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { HiOutlineHeart, HiOutlineShoppingBag } from 'react-icons/hi'
import { selectWishlist, toggleWishlist } from '../store/slices/wishlistSlice'
import { addToCart } from '../store/slices/cartSlice'
import ProductCard from '../components/product/ProductCard'

export default function Wishlist() {
  const { products } = useSelector(selectWishlist)

  return (
    <div className="page-container py-10">
      <h1 className="text-3xl font-display font-bold text-white mb-8">My Wishlist <span className="text-gray-400 font-normal text-xl">({products.length})</span></h1>
      {products.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <div className="w-24 h-24 bg-dark-700 rounded-full flex items-center justify-center mb-6"><HiOutlineHeart className="w-10 h-10 text-gray-600" /></div>
          <h3 className="text-xl font-semibold text-white mb-3">Your wishlist is empty</h3>
          <p className="text-gray-400 mb-8">Save items you love and come back to them anytime</p>
          <Link to="/products" className="btn-primary">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}
