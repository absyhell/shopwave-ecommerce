import { Link } from 'react-router-dom'
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker } from 'react-icons/hi'
import { FaGithub, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa'

const footerLinks = {
  Shop: [
    { to: '/products', label: 'All Products' },
    { to: '/products?featured=true', label: 'Featured' },
    { to: '/products?sort=soldCount', label: 'Best Sellers' },
    { to: '/products?sort=createdAt', label: 'New Arrivals' },
  ],
  Account: [
    { to: '/profile', label: 'My Profile' },
    { to: '/orders', label: 'My Orders' },
    { to: '/wishlist', label: 'Wishlist' },
    { to: '/cart', label: 'Shopping Cart' },
  ],
  Support: [
    { to: '#', label: 'Help Center' },
    { to: '#', label: 'Shipping Info' },
    { to: '#', label: 'Returns Policy' },
    { to: '#', label: 'Track Order' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-dark-800 border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-display font-bold">S</span>
              </div>
              <span className="text-2xl font-display font-bold text-white">
                Shop<span className="text-primary-400">Wave</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs mb-6">
              A premium e-commerce experience built with modern technology. Discover thousands of products with fast delivery and secure payments.
            </p>
            <div className="space-y-2.5">
              {[
                { Icon: HiOutlineMail, text: 'support@shopwave.com' },
                { Icon: HiOutlinePhone, text: '+91 98765 43210' },
                { Icon: HiOutlineLocationMarker, text: 'Bengaluru, Karnataka, India' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-gray-400 text-sm">
                  <Icon className="w-4 h-4 text-primary-400 flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map(({ to, label }) => (
                  <li key={label}>
                    <Link to={to} className="text-gray-400 hover:text-primary-400 text-sm transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} ShopWave. All rights reserved. Built with Spring Boot 3 + React.
          </p>
          <div className="flex items-center gap-4">
            {[
              { Icon: FaGithub, href: 'https://github.com' },
              { Icon: FaTwitter, href: 'https://twitter.com' },
              { Icon: FaLinkedin, href: 'https://linkedin.com' },
              { Icon: FaInstagram, href: 'https://instagram.com' },
            ].map(({ Icon, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer"
                className="text-gray-500 hover:text-primary-400 transition-colors">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
