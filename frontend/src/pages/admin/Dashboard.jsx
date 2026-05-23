import { useState, useEffect } from 'react'
import { HiOutlineTrendingUp, HiOutlineShoppingBag, HiOutlineUsers, HiOutlineTag, HiOutlineExclamation } from 'react-icons/hi'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { analyticsAPI } from '../../services'
import { StatCardSkeleton } from '../../components/common/Skeletons'

const StatCard = ({ icon: Icon, label, value, sub, color = 'primary', trend }) => (
  <div className="card p-6">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 bg-${color}-500/10 rounded-2xl flex items-center justify-center`}>
        <Icon className={`w-6 h-6 text-${color}-400`} />
      </div>
      {trend !== undefined && (
        <span className={`badge ${trend >= 0 ? 'badge-success' : 'badge-danger'} text-xs`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <p className="text-gray-400 text-sm mb-1">{label}</p>
    <p className="text-2xl font-display font-bold text-white">{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="bg-dark-700 border border-white/10 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      {payload.map((p, i) => <p key={i} className="text-white text-sm font-semibold">₹{Number(p.value).toLocaleString()}</p>)}
    </div>
  )
  return null
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.getDashboard().then(({ data }) => setAnalytics(data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const fmtCurrency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`
  const fmtNum = (v) => Number(v || 0).toLocaleString()

  const revenueData = analytics?.dailyRevenue?.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    revenue: parseFloat(d.revenue || 0),
    orders: d.orderCount,
  })) || []

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back! Here's your store overview.</p>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={HiOutlineTrendingUp} label="Total Revenue" value={fmtCurrency(analytics?.totalRevenue)} sub={`${fmtCurrency(analytics?.revenueThisMonth)} this month`} color="primary" trend={12} />
          <StatCard icon={HiOutlineShoppingBag} label="Total Orders" value={fmtNum(analytics?.totalOrders)} sub={`${fmtNum(analytics?.ordersThisMonth)} this month`} color="blue" trend={8} />
          <StatCard icon={HiOutlineUsers} label="Total Users" value={fmtNum(analytics?.totalUsers)} sub={`${fmtNum(analytics?.newUsersThisMonth)} new this month`} color="green" trend={5} />
          <StatCard icon={HiOutlineTag} label="Active Products" value={fmtNum(analytics?.totalProducts)} sub={`${analytics?.lowStockProducts || 0} low stock · ${analytics?.outOfStockProducts || 0} out of stock`} color="yellow" />
        </div>
      )}

      {/* Alerts */}
      {analytics?.lowStockProducts > 0 && (
        <div className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl px-5 py-4 mb-8 text-sm">
          <HiOutlineExclamation className="w-5 h-5 flex-shrink-0" />
          <span><strong>{analytics.lowStockProducts}</strong> products are running low on stock. <button className="underline hover:no-underline">Review inventory →</button></span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="xl:col-span-2 card p-6">
          <h2 className="text-lg font-display font-bold text-white mb-6">Revenue — Last 30 Days</h2>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="revenue" stroke="#e94560" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#e94560' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">No revenue data yet</div>
          )}
        </div>

        {/* Top Products */}
        <div className="card p-6">
          <h2 className="text-lg font-display font-bold text-white mb-6">Top Products</h2>
          <div className="space-y-4">
            {analytics?.topProducts?.length > 0
              ? analytics.topProducts.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-dark-600 rounded-lg flex items-center justify-center text-xs font-bold text-gray-400 flex-shrink-0">{i+1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{p.name}</p>
                    <p className="text-gray-400 text-xs">{p.sold} sold</p>
                  </div>
                  <span className="text-primary-400 text-sm font-bold flex-shrink-0">₹{Number(p.revenue||0).toLocaleString()}</span>
                </div>
              ))
              : <p className="text-gray-500 text-sm text-center py-8">No sales data yet</p>
            }
          </div>
        </div>
      </div>

      {/* Orders bar chart */}
      {revenueData.length > 0 && (
        <div className="card p-6 mt-6">
          <h2 className="text-lg font-display font-bold text-white mb-6">Orders — Last 30 Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#718096', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
              <Bar dataKey="orders" fill="#e94560" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
