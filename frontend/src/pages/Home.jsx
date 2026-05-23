import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HiArrowRight, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh, HiOutlineSupport } from 'react-icons/hi'
import { productAPI, categoryAPI } from '../services'
import ProductCard from '../components/product/ProductCard'
import { ProductCardSkeleton } from '../components/common/Skeletons'

const HERO_SLIDES = [
  {
    title: 'Discover\nPremium Products',
    subtitle: 'Curated collection of the finest products from top brands worldwide.',
    cta: 'Shop Now',
    href: '/products',
    gradient: 'from-primary-900/80 via-dark-800/60 to-transparent',
    accent: 'text-primary-400',
    bg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80',
  },
  {
    title: 'New Season\nArrivals',
    subtitle: 'Fresh drops every week. Be the first to own the latest styles.',
    cta: 'Explore New',
    href: '/products?sort=createdAt&dir=desc',
    gradient: 'from-indigo-900/80 via-dark-800/60 to-transparent',
    accent: 'text-indigo-400',
    bg: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&q=80',
  },
  {
    title: 'Best Sellers\nOf The Season',
    subtitle: 'Thousands of happy customers. Join the ShopWave family.',
    cta: 'View Best Sellers',
    href: '/products?sort=soldCount&dir=desc',
    gradient: 'from-pink-900/80 via-dark-800/60 to-transparent',
    accent: 'text-pink-400',
    bg: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600&q=80',
  },
]

const FEATURES = [
  { icon: HiOutlineTruck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: HiOutlineShieldCheck, title: 'Secure Payment', desc: 'SSL encrypted checkout' },
  { icon: HiOutlineRefresh, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: HiOutlineSupport, title: '24/7 Support', desc: 'Always here to help' },
]

export default function Home() {
  const [slide, setSlide] = useState(0)
  const [featured, setFeatured] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 6000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const [feat, best, newArr, cats] = await Promise.all([
          productAPI.getFeatured(),
          productAPI.getBestSellers(8),
          productAPI.getNewArrivals(8),
          categoryAPI.getAll(),
        ])
        setFeatured(feat.data.data || [])
        setBestSellers(best.data.data || [])
        setNewArrivals(newArr.data.data || [])
        setCategories(cats.data.data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const current = HERO_SLIDES[slide]

  return (
    <div className="overflow-x-hidden">
      {/* Hero Carousel */}
      <section className="relative h-[85vh] min-h-[560px] overflow-hidden">
        {HERO_SLIDES.map((s, i) => (
          <div key={i} className={`absolute inset-0 transition-all duration-1000 ${i === slide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}>
            <img src={s.bg} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
          </div>
        ))}

        <div className="relative h-full flex items-center">
          <div className="page-container w-full">
            <div className="max-w-xl">
              <div className="animate-slide-up" key={slide}>
                <span className={`text-sm font-semibold uppercase tracking-widest ${current.accent} mb-4 block`}>
                  ShopWave Collection
                </span>
                <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-tight mb-6 whitespace-pre-line">
                  {current.title}
                </h1>
                <p className="text-lg text-gray-300 mb-8 leading-relaxed">{current.subtitle}</p>
                <div className="flex items-center gap-4">
                  <Link to={current.href} className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                    {current.cta} <HiArrowRight className="w-5 h-5" />
                  </Link>
                  <Link to="/products" className="text-white/70 hover:text-white transition-colors flex items-center gap-2 text-sm">
                    View All <HiArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)}
              className={`transition-all duration-300 rounded-full ${i === slide ? 'w-8 h-2 bg-primary-500' : 'w-2 h-2 bg-white/30 hover:bg-white/50'}`} />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-dark-700/50 border-y border-white/5">
        <div className="page-container py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="page-container py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-heading">Shop by <span className="gradient-text">Category</span></h2>
            <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1 transition-colors">
              View All <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map(cat => (
              <Link key={cat.id} to={`/categories/${cat.id}`}
                className="group card p-4 text-center hover:border-primary-500/50 transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 mx-auto bg-primary-500/10 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-primary-500/20 transition-colors overflow-hidden">
                  {cat.imageUrl
                    ? <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                    : <span className="text-2xl">{cat.name.charAt(0)}</span>
                  }
                </div>
                <p className="text-sm font-medium text-white group-hover:text-primary-400 transition-colors">{cat.name}</p>
                {cat.productCount > 0 && <p className="text-xs text-gray-500 mt-0.5">{cat.productCount} items</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="page-container pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-heading">Featured <span className="gradient-text">Products</span></h2>
          <Link to="/products?featured=true" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1 transition-colors">
            See All <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading
          ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">{Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featured.slice(0, 8).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        }
      </section>

      {/* Promo banner */}
      <section className="page-container pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-900 via-dark-700 to-dark-800 border border-primary-500/20 p-10 md:p-16">
          <div className="relative z-10">
            <span className="text-primary-400 text-sm font-semibold uppercase tracking-widest">Limited Time Offer</span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mt-3 mb-4">
              Up to <span className="text-primary-400">50% Off</span><br />on Best Sellers
            </h2>
            <p className="text-gray-300 mb-8 max-w-md">Don't miss out on our biggest sale of the season. Premium products at unbeatable prices.</p>
            <Link to="/products?sort=soldCount&dir=desc" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
              Shop Sale <HiArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-primary-500/5 to-transparent" />
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Best Sellers */}
      <section className="page-container pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-heading">Best <span className="gradient-text">Sellers</span></h2>
          <Link to="/products?sort=soldCount&dir=desc" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1 transition-colors">
            See All <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading
          ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">{Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {bestSellers.slice(0, 8).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        }
      </section>

      {/* New Arrivals */}
      <section className="page-container pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-heading">New <span className="gradient-text">Arrivals</span></h2>
          <Link to="/products?sort=createdAt&dir=desc" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1 transition-colors">
            See All <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading
          ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">{Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {newArrivals.slice(0, 8).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        }
      </section>
    </div>
  )
}
