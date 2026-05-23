import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CartSidebar from '../cart/CartSidebar'
import { useSelector } from 'react-redux'
import { selectCartSidebar } from '../../store/slices/uiSlice'

export default function Layout() {
  const cartOpen = useSelector(selectCartSidebar)

  return (
    <div className="min-h-screen flex flex-col bg-[#0d1117]">
      <Navbar />
      <main className="flex-1 pt-16">
        <Outlet />
      </main>
      <Footer />
      {cartOpen && <CartSidebar />}
    </div>
  )
}
