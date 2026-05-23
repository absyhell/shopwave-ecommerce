import { useState, useCallback, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser,
  HiOutlineSearch, HiOutlineMenu, HiOutlineX, HiOutlineLogout,
  HiOutlineCog, HiOutlineChartBar, HiOutlineMoon, HiOutlineSun
} from 'react-icons/hi'
import { selectIsLoggedIn, selectUser, selectIsAdmin, logout } from '../../store/slices/authSlice'
import { selectCartCount } from '../../store/slices/cartSlice'
import { setCartSidebar } from '../../store/slices/uiSlice'
import { selectTheme, toggleTheme } from '../../store/slices/uiSlice'
import { productAPI } from '../../services'
import { useDebounce } from '../../hooks/useDebounce'

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const user = useSelector(selectUser)
  const isAdmin = useSelector(selectIsAdmin)
  const cartCount = useSelector(selectCartCount)
  const theme = useSelector(selectTheme)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const searchRef = useRef(null)
  const userMenuRef = useRef(null)
  const debouncedSearch = useDebounce(searchQuery, 350)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!debouncedSearch.trim()) { setSearchResults([]); return }
    productAPI.search({ keyword: debouncedSearch, size: 5 }).then(({ data }) => {
      setSearchResults(data.data?.content || [])
    }).catch(() => setSearchResults([]))
  }, [debouncedSearch])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [location])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
    setUserMenuOpen(false)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const navLinks = [
    { to: '/products', label: 'Shop' },
    { to: '/products?featured=true', label: 'Featured' },
    { to: '/products?sort=soldCount&dir=desc', label: 'Best Sellers' },
    { to: '/products?sort=createdAt&dir=desc', label: 'New Arrivals' },
  ]

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-dark-800/95 backdrop-blur-xl border-b border-white/5 shadow-xl shadow-black/20' : 'bg-dark-800/80 backdrop-blur-sm'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/30">
              <span className="text-white font-display font-bold text-sm">S</span>
            </div>
            <span className="text-xl font-display font-bold text-white hidden sm:block group-hover:text-primary-400 transition-colors">
              Shop<span className="text-primary-400">Wave</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  location.pathname === to
                    ? 'text-primary-400 bg-primary-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}>
                {label}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                <HiOutlineSearch className="w-5 h-5" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-12 w-80 bg-dark-700 border border-white/10 rounded-2xl shadow-2xl animate-slide-up overflow-hidden">
                  <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 p-3 border-b border-white/5">
                    <HiOutlineSearch className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products..."
                      className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                    />
                    {searchQuery && (
                      <button type="button" onClick={() => { setSearchQuery(''); setSearchResults([]) }}>
                        <HiOutlineX className="w-4 h-4 text-gray-400 hover:text-white" />
                      </button>
                    )}
                  </form>
                  {searchResults.length > 0 && (
                    <div className="py-2 max-h-64 overflow-y-auto">
                      {searchResults.map((product) => (
                        <Link key={product.id} to={`/products/${product.slug}`}
                          onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors">
                          <div className="w-10 h-10 bg-dark-600 rounded-lg overflow-hidden flex-shrink-0">
                            {product.primaryImageUrl && (
                              <img src={product.primaryImageUrl} alt={product.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{product.name}</p>
                            <p className="text-xs text-primary-400">₹{product.price?.toLocaleString()}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button onClick={() => dispatch(toggleTheme())}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all hidden sm:flex">
              {theme === 'dark' ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
            </button>

            {isLoggedIn && (
              <>
                {/* Wishlist */}
                <Link to="/wishlist" className="p-2 text-gray-400 hover:text-primary-400 hover:bg-white/5 rounded-lg transition-all relative hidden sm:flex">
                  <HiOutlineHeart className="w-5 h-5" />
                </Link>

                {/* Cart */}
                <button onClick={() => dispatch(setCartSidebar(true))}
                  className="relative p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                  <HiOutlineShoppingBag className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg shadow-primary-500/30">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>

                {/* User menu */}
                <div className="relative" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 pl-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                    <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {user?.firstName?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden sm:block">{user?.firstName}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-12 w-52 bg-dark-700 border border-white/10 rounded-2xl shadow-2xl py-2 animate-slide-up">
                      <div className="px-4 py-2.5 border-b border-white/5">
                        <p className="text-sm font-semibold text-white">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      </div>
                      {[
                        { to: '/profile', icon: HiOutlineUser, label: 'My Profile' },
                        { to: '/orders', icon: HiOutlineShoppingBag, label: 'My Orders' },
                        ...(isAdmin ? [
                          { to: '/admin', icon: HiOutlineChartBar, label: 'Admin Dashboard' },
                        ] : []),
                      ].map(({ to, icon: Icon, label }) => (
                        <Link key={to} to={to} onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <Icon className="w-4 h-4" />
                          {label}
                        </Link>
                      ))}
                      <div className="border-t border-white/5 mt-1 pt-1">
                        <button onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors">
                          <HiOutlineLogout className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {!isLoggedIn && (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-2 hidden sm:block">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all md:hidden">
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 py-4 animate-slide-up">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                {label}
              </Link>
            ))}
            {isLoggedIn && (
              <>
                <Link to="/wishlist" className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Wishlist</Link>
                <Link to="/orders" className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">My Orders</Link>
                <Link to="/profile" className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">Profile</Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
