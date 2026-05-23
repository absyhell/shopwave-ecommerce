import { useState, useEffect } from 'react'
import { HiOutlineSearch, HiOutlineUser } from 'react-icons/hi'
import { userAPI } from '../../services'
import { TableSkeleton } from '../../components/common/Skeletons'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    setLoading(true)
    userAPI.getAll({ page, size: 15, keyword: search || undefined })
      .then(({ data }) => { setUsers(data.data?.content || []); setTotalPages(data.data?.totalPages || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }, [page, search])

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—'

  return (
    <div className="p-8">
      <div className="mb-8"><h1 className="text-3xl font-display font-bold text-white">Users</h1><p className="text-gray-400 text-sm mt-1">All registered customers and admins</p></div>
      <div className="relative mb-6 max-w-md">
        <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} placeholder="Search users..." className="input-field pl-12" />
      </div>
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['User', 'Email', 'Phone', 'Role', 'Joined', 'Status'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="px-6 py-8"><TableSkeleton rows={6} cols={6} /></td></tr>
              : users.length === 0 ? <tr><td colSpan={6} className="py-16 text-center text-gray-500">No users found</td></tr>
              : users.map(u => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {u.firstName?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-white font-medium text-sm">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{u.email}</td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{u.phone || '—'}</td>
                  <td className="px-6 py-4"><span className={`badge ${u.role === 'ADMIN' ? 'badge-warning' : 'badge-primary'}`}>{u.role}</span></td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-4"><span className={`badge ${u.enabled ? 'badge-success' : 'badge-danger'}`}>{u.enabled ? 'Active' : 'Disabled'}</span></td>
                </tr>
              ))
            }
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-white/5">
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`w-9 h-9 rounded-lg text-sm font-medium ${i === page ? 'bg-primary-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white'}`}>{i + 1}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
