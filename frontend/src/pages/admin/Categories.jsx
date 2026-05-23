import { useState, useEffect } from 'react'
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi'
import { categoryAPI } from '../../services'
import toast from 'react-hot-toast'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editCat, setEditCat] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', imageUrl: '', parentId: '' })
  const [saving, setSaving] = useState(false)

  const fetch = () => { setLoading(true); categoryAPI.getAll().then(({ data }) => setCategories(data.data || [])).finally(() => setLoading(false)) }
  useEffect(() => { fetch() }, [])

  const openCreate = () => { setEditCat(null); setForm({ name: '', description: '', imageUrl: '', parentId: '' }); setShowModal(true) }
  const openEdit = (c) => { setEditCat(c); setForm({ name: c.name, description: c.description || '', imageUrl: c.imageUrl || '', parentId: c.parentId || '' }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, parentId: form.parentId || undefined }
      if (editCat) { await categoryAPI.update(editCat.id, payload); toast.success('Category updated') }
      else { await categoryAPI.create(payload); toast.success('Category created') }
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this category?')) return
    try { await categoryAPI.delete(id); toast.success('Category deactivated'); fetch() } catch { toast.error('Failed') }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-3xl font-display font-bold text-white">Categories</h1><p className="text-gray-400 text-sm mt-1">Organise your product catalogue</p></div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> Add Category</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {loading ? Array(8).fill(0).map((_, i) => <div key={i} className="card h-40 skeleton" />) :
          categories.map(cat => (
            <div key={cat.id} className="card p-5 group hover:border-primary-500/30 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-500/10 rounded-xl overflow-hidden flex items-center justify-center">
                  {cat.imageUrl ? <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" /> : <span className="text-2xl">{cat.name.charAt(0)}</span>}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg"><HiOutlinePencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg"><HiOutlineTrash className="w-4 h-4" /></button>
                </div>
              </div>
              <h3 className="text-white font-semibold">{cat.name}</h3>
              <p className="text-gray-500 text-sm mt-1">{cat.productCount || 0} products</p>
            </div>
          ))
        }
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-dark-800 border border-white/10 rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-xl font-display font-bold text-white">{editCat ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div><label className="text-sm text-gray-400 mb-1.5 block">Name *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="input-field" placeholder="Category name" /></div>
              <div><label className="text-sm text-gray-400 mb-1.5 block">Description</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="input-field resize-none" placeholder="Optional description" /></div>
              <div><label className="text-sm text-gray-400 mb-1.5 block">Image URL</label><input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="input-field" placeholder="https://..." /></div>
              <div><label className="text-sm text-gray-400 mb-1.5 block">Parent Category</label>
                <select value={form.parentId} onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))} className="input-field">
                  <option value="">None (top-level)</option>
                  {categories.filter(c => !editCat || c.id !== editCat.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : editCat ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
