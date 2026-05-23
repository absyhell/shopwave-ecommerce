import { useState } from 'react'
import { useSelector } from 'react-redux'
import { HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineCog } from 'react-icons/hi'
import { selectUser } from '../store/slices/authSlice'
import { Link } from 'react-router-dom'

export default function Profile() {
  const user = useSelector(selectUser)
  const [activeTab, setActiveTab] = useState('info')
  const TABS = [{ id: 'info', label: 'Profile Info', icon: HiOutlineUser }, { id: 'security', label: 'Security', icon: HiOutlineCog }]

  return (
    <div className="page-container py-10 max-w-3xl">
      <h1 className="text-3xl font-display font-bold text-white mb-8">My Account</h1>

      {/* Avatar card */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-pink-600 rounded-2xl flex items-center justify-center text-white text-3xl font-display font-bold shadow-xl shadow-primary-500/30">
          {user?.firstName?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-white">{user?.firstName} {user?.lastName}</h2>
          <p className="text-gray-400 text-sm">{user?.email}</p>
          <span className={`badge mt-2 ${user?.role === 'ADMIN' ? 'badge-warning' : 'badge-primary'}`}>{user?.role}</span>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[{ to: '/orders', icon: HiOutlineShoppingBag, label: 'My Orders' }, { to: '/wishlist', icon: HiOutlineHeart, label: 'Wishlist' }].map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="card p-5 flex items-center gap-3 hover:border-primary-500/30 transition-all group">
            <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center group-hover:bg-primary-500/20 transition-colors">
              <Icon className="w-5 h-5 text-primary-400" />
            </div>
            <span className="text-white font-medium">{label}</span>
          </Link>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex gap-1 border-b border-white/5 mb-6">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-all ${activeTab === id ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-white'}`}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {activeTab === 'info' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { label: 'First Name', value: user?.firstName, icon: HiOutlineUser },
              { label: 'Last Name', value: user?.lastName, icon: HiOutlineUser },
              { label: 'Email Address', value: user?.email, icon: HiOutlineMail },
              { label: 'Phone', value: user?.phone || 'Not set', icon: HiOutlinePhone },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-dark-700/50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-dark-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-primary-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-white font-medium text-sm">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'security' && (
          <div className="max-w-sm space-y-4">
            <p className="text-gray-400 text-sm">Change your password to keep your account secure.</p>
            <input type="password" placeholder="Current password" className="input-field" />
            <input type="password" placeholder="New password" className="input-field" />
            <input type="password" placeholder="Confirm new password" className="input-field" />
            <button className="btn-primary w-full">Update Password</button>
          </div>
        )}
      </div>
    </div>
  )
}
