import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { HiOutlineChartBar, HiOutlineShoppingBag, HiOutlineTag, HiOutlineUsers, HiOutlineCollection, HiOutlineLogout, HiOutlineMenu, HiOutlineX, HiOutlineHome } from 'react-icons/hi'
import { logout, selectUser } from '../../store/slices/authSlice'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: HiOutlineChartBar, end: true },
  { to: '/admin/products', label: 'Products', icon: HiOutlineTag },
  { to: '/admin/orders', label: 'Orders', icon: HiOutlineShoppingBag },
  { to: '/admin/categories', label: 'Categories', icon: HiOutlineCollection },
  { to: '/admin/users', label: 'Users', icon: HiOutlineUsers },
]

export default function AdminLayout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => { dispatch(logout()); navigate('/') }

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 bg-dark-800 border-r border-white/5 flex flex-col fixed top-0 bottom-0 left-0 z-40`}>
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-4 border-b border-white/5">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-display font-bold text-sm">S</span>
          </div>
          {sidebarOpen && <span className="text-white font-display font-bold">Admin</span>}
          <button onClick={() => setSidebarOpen(s => !s)} className="ml-auto p-1 text-gray-400 hover:text-white transition-colors">
            {sidebarOpen ? <HiOutlineX className="w-4 h-4" /> : <HiOutlineMenu className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <NavLink to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all">
            <HiOutlineHome className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && 'Back to Store'}
          </NavLink>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all w-full">
            <HiOutlineLogout className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && 'Sign Out'}
          </button>
          {sidebarOpen && user && (
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user.firstName?.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <div className="min-h-screen">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
