import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { HiOutlineAdjustments, HiOutlineX, HiOutlineChevronDown } from 'react-icons/hi'
import { productAPI, categoryAPI } from '../services'
import ProductCard from '../components/product/ProductCard'
import { ProductCardSkeleton } from '../components/common/Skeletons'
import { useDebounce } from '../hooks/useDebounce'

const SORT_OPTIONS = [
  { value: 'createdAt-desc', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'averageRating-desc', label: 'Top Rated' },
  { value: 'soldCount-desc', label: 'Best Selling' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const keyword = searchParams.get('keyword') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const sortParam = searchParams.get('sort') || 'createdAt'
  const dirParam = searchParams.get('dir') || 'desc'
  const page = parseInt(searchParams.get('page') || '0')
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const brand = searchParams.get('brand') || ''

  const [localKeyword, setLocalKeyword] = useState(keyword)
  const [localMin, setLocalMin] = useState(minPrice)
  const [localMax, setLocalMax] = useState(maxPrice)
  const debouncedKeyword = useDebounce(localKeyword, 400)

  const currentSort = `${sortParam}-${dirParam}`

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        keyword: debouncedKeyword || undefined,
        categoryId: categoryId || undefined,
        minPrice: localMin || undefined,
        maxPrice: localMax || undefined,
        brand: brand || undefined,
        page, size: 12,
        sort: sortParam, dir: dirParam,
      }
      const { data } = await productAPI.search(params)
      setProducts(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setTotalElements(data.data?.totalElements || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [debouncedKeyword, categoryId, localMin, localMax, brand, page, sortParam, dirParam])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  useEffect(() => {
    categoryAPI.getAll().then(({ data }) => setCategories(data.data || []))
    productAPI.getBrands().then(({ data }) => setBrands(data.data || []))
  }, [])

  const updateParam = (key, val) => {
    const p = new URLSearchParams(searchParams)
    if (val) p.set(key, val); else p.delete(key)
    p.set('page', '0')
    setSearchParams(p)
  }

  const handleSort = (val) => {
    const [s, d] = val.split('-')
    const p = new URLSearchParams(searchParams)
    p.set('sort', s); p.set('dir', d); p.set('page', '0')
    setSearchParams(p)
  }

  const clearFilters = () => {
    setLocalKeyword(''); setLocalMin(''); setLocalMax('')
    setSearchParams({})
  }

  const hasFilters = keyword || categoryId || minPrice || maxPrice || brand

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">
            {keyword ? `Results for "${keyword}"` : categoryId ? 'Category Products' : 'All Products'}
          </h1>
          {!loading && <p className="text-gray-400 text-sm mt-1">{totalElements} products found</p>}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-dark-700 border border-white/10 text-gray-300 hover:text-white rounded-xl text-sm transition-all">
            <HiOutlineAdjustments className="w-4 h-4" />
            Filters {hasFilters && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
          </button>
          <select value={currentSort} onChange={e => handleSort(e.target.value)}
            className="px-4 py-2.5 bg-dark-700 border border-white/10 text-gray-300 rounded-xl text-sm outline-none focus:border-primary-500 transition-all">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`w-64 flex-shrink-0 space-y-6 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                  <HiOutlineX className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>

            {/* Search */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Search</label>
              <input value={localKeyword} onChange={e => setLocalKeyword(e.target.value)}
                placeholder="Search products..." className="input-field text-sm" />
            </div>

            {/* Category */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Category</label>
              <div className="space-y-1.5">
                <button onClick={() => updateParam('categoryId', '')}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${!categoryId ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  All Categories
                </button>
                {categories.map(c => (
                  <button key={c.id} onClick={() => updateParam('categoryId', c.id)}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${categoryId == c.id ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Price Range</label>
              <div className="flex gap-2">
                <input value={localMin} onChange={e => setLocalMin(e.target.value)}
                  onBlur={() => updateParam('minPrice', localMin)}
                  placeholder="Min" type="number" className="input-field text-sm w-1/2" />
                <input value={localMax} onChange={e => setLocalMax(e.target.value)}
                  onBlur={() => updateParam('maxPrice', localMax)}
                  placeholder="Max" type="number" className="input-field text-sm w-1/2" />
              </div>
            </div>

            {/* Brand */}
            {brands.length > 0 && (
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Brand</label>
                <select value={brand} onChange={e => updateParam('brand', e.target.value)}
                  className="input-field text-sm w-full">
                  <option value="">All Brands</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            )}
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(12).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-24 h-24 bg-dark-700 rounded-full flex items-center justify-center mb-6">
                <HiOutlineAdjustments className="w-10 h-10 text-gray-600" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your filters or search terms</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button key={i} onClick={() => updateParam('page', i)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                        i === page ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'bg-dark-700 text-gray-400 hover:text-white border border-white/5'
                      }`}>{i + 1}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
