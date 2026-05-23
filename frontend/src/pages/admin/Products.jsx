import { useState, useEffect } from 'react'
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch, HiOutlinePhotograph } from 'react-icons/hi'
import { productAPI, categoryAPI } from '../../services'
import toast from 'react-hot-toast'
import { TableSkeleton } from '../../components/common/Skeletons'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', price: '', comparePrice: '', stockQuantity: '', categoryId: '', brand: '', sku: '', featured: false, active: true })

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data } = await productAPI.search({ keyword: search || undefined, page, size: 15 })
      setProducts(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchProducts() }, [page, search])
  useEffect(() => { categoryAPI.getAll().then(({ data }) => setCategories(data.data || [])) }, [])

  const openCreate = () => {
    setEditProduct(null)
    setForm({ name: '', description: '', price: '', comparePrice: '', stockQuantity: 0, categoryId: '', brand: '', sku: '', featured: false, active: true })
    setShowModal(true)
  }

  const openEdit = (p) => {
    setEditProduct(p)
    setForm({ name: p.name, description: p.description || '', price: p.price, comparePrice: p.comparePrice || '', stockQuantity: p.stockQuantity, categoryId: p.category?.id || '', brand: p.brand || '', sku: p.sku || '', featured: p.featured, active: p.active })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: parseFloat(form.price), comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : undefined, stockQuantity: parseInt(form.stockQuantity), categoryId: parseInt(form.categoryId) }
      if (editProduct) { await productAPI.update(editProduct.id, payload); toast.success('Product updated') }
      else { await productAPI.create(payload); toast.success('Product created') }
      setShowModal(false)
      fetchProducts()
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this product?')) return
    try { await productAPI.delete(id); toast.success('Product deactivated'); fetchProducts() } catch { toast.error('Failed') }
  }

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Products</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your product catalogue</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-5 h-5" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} placeholder="Search products..." className="input-field pl-12" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5 text-left">
                {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8"><TableSkeleton rows={5} cols={6} /></td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-16 text-center text-gray-500">No products found</td></tr>
              ) : products.map(p => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/2 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-dark-600 rounded-xl overflow-hidden flex-shrink-0">
                        {p.primaryImageUrl && <img src={p.primaryImageUrl} alt={p.name} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm line-clamp-1 max-w-48">{p.name}</p>
                        {p.sku && <p className="text-gray-500 text-xs">{p.sku}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{p.categoryName}</td>
                  <td className="px-6 py-4">
                    <p className="text-white text-sm font-semibold">{formatPrice(p.price)}</p>
                    {p.comparePrice > p.price && <p className="text-gray-500 text-xs line-through">{formatPrice(p.comparePrice)}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${p.stockQuantity === 0 ? 'badge-danger' : p.stockQuantity <= 10 ? 'badge-warning' : 'badge-success'}`}>
                      {p.stockQuantity === 0 ? 'Out of stock' : p.stockQuantity <= 10 ? `Low: ${p.stockQuantity}` : p.stockQuantity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${p.active ? 'badge-success' : 'badge-danger'}`}>{p.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Edit">
                        <HiOutlinePencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all" title="Deactivate">
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-white/5">
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${i === page ? 'bg-primary-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white'}`}>{i + 1}</button>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-dark-800 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-xl font-display font-bold text-white">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition-colors">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm text-gray-400 mb-1.5 block">Product Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Enter product name" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-400 mb-1.5 block">Description *</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required rows={4} placeholder="Product description" className="input-field resize-none" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Price (₹) *</label>
                  <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required placeholder="0.00" className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Compare Price (₹)</label>
                  <input type="number" step="0.01" value={form.comparePrice} onChange={e => setForm(f => ({ ...f, comparePrice: e.target.value }))} placeholder="0.00" className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Stock Quantity *</label>
                  <input type="number" value={form.stockQuantity} onChange={e => setForm(f => ({ ...f, stockQuantity: e.target.value }))} required placeholder="0" className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Category *</label>
                  <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required className="input-field">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Brand</label>
                  <input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="Brand name" className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">SKU</label>
                  <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="Unique SKU" className="input-field" />
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 accent-primary-500" />
                    <span className="text-sm text-gray-400">Featured</span>
                  </label>
                  {editProduct && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 accent-primary-500" />
                      <span className="text-sm text-gray-400">Active</span>
                    </label>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
