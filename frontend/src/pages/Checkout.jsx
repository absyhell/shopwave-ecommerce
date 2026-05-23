import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { HiOutlinePlus, HiArrowLeft, HiOutlineTag, HiOutlineCheck } from 'react-icons/hi'
import { selectCart } from '../store/slices/cartSlice'
import { userAPI, orderAPI, paymentAPI, couponAPI } from '../services'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = [
  { value: 'STRIPE', label: 'Credit / Debit Card', desc: 'Powered by Stripe' },
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', desc: 'Pay when you receive' },
]

export default function Checkout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { items, subtotal } = useSelector(selectCart)

  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('STRIPE')
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [validatingCoupon, setValidatingCoupon] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [step, setStep] = useState(1) // 1=address, 2=payment, 3=review
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', addressLine1: '', city: '', state: '', postalCode: '', country: 'India', addressType: 'HOME' })

  const shipping = subtotal >= 999 ? 0 : 49
  const tax = ((subtotal - couponDiscount + shipping) * 0.18)
  const total = subtotal - couponDiscount + shipping + tax

  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`

  useEffect(() => {
    if (items.length === 0) { navigate('/cart'); return }
    userAPI.getAddresses().then(({ data }) => {
      const addrs = data.data || []
      setAddresses(addrs)
      const def = addrs.find(a => a.defaultAddress) || addrs[0]
      if (def) setSelectedAddress(def.id)
    }).catch(() => {})
  }, [])

  const validateCoupon = async () => {
    if (!couponCode.trim()) return
    setValidatingCoupon(true)
    try {
      const { data } = await couponAPI.validate(couponCode)
      const discount = Math.min(data.data.discountAmount || 0, subtotal)
      setCouponDiscount(discount)
      toast.success(`Coupon applied! Saved ${formatPrice(discount)}`)
    } catch { toast.error('Invalid or expired coupon code') }
    finally { setValidatingCoupon(false) }
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    try {
      const { data } = await userAPI.addAddress({ ...newAddress, defaultAddress: addresses.length === 0 })
      const added = data.data
      setAddresses(prev => [...prev, added])
      setSelectedAddress(added.id)
      setShowAddressForm(false)
      toast.success('Address added')
    } catch { toast.error('Failed to add address') }
  }

  const placeOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return }
    setPlacingOrder(true)
    try {
      const { data } = await orderAPI.create({
        addressId: selectedAddress,
        paymentMethod,
        couponCode: couponCode || undefined,
      })
      const order = data.data

      if (paymentMethod === 'STRIPE') {
        const pi = await paymentAPI.createIntent(order.orderNumber, 'inr')
        // In production: open Stripe Elements modal here
        // For demo: simulate payment confirmation
        await paymentAPI.confirm(pi.data.data.paymentIntentId)
      }

      toast.success('Order placed successfully! 🎉')
      navigate(`/orders/${order.orderNumber}`)
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to place order')
    } finally { setPlacingOrder(false) }
  }

  const STEPS = ['Address', 'Payment', 'Review']

  return (
    <div className="page-container py-10">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        <button onClick={() => navigate('/cart')} className="mr-2 p-2 text-gray-400 hover:text-white transition-colors">
          <HiArrowLeft className="w-5 h-5" />
        </button>
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <button onClick={() => i + 1 < step && setStep(i + 1)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${step >= i + 1 ? 'text-primary-400' : 'text-gray-500'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${step > i + 1 ? 'bg-primary-500 border-primary-500' : step === i + 1 ? 'border-primary-500 bg-primary-500/20' : 'border-gray-600'}`}>
                {step > i + 1 ? <HiOutlineCheck className="w-4 h-4 text-white" /> : <span className="text-xs font-bold">{i + 1}</span>}
              </div>
              <span className="hidden sm:block">{s}</span>
            </button>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-8 transition-colors ${step > i + 1 ? 'bg-primary-500' : 'bg-dark-600'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="text-lg font-display font-bold text-white mb-5">Delivery Address</h2>
              <div className="space-y-3 mb-4">
                {addresses.map(addr => (
                  <label key={addr.id} className={`flex gap-4 p-4 rounded-xl border cursor-pointer transition-all ${selectedAddress === addr.id ? 'border-primary-500 bg-primary-500/5' : 'border-white/10 hover:border-white/20'}`}>
                    <input type="radio" name="address" value={addr.id} checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} className="mt-1 accent-primary-500" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-semibold">{addr.fullName}</span>
                        <span className="badge badge-info text-xs">{addr.addressType}</span>
                        {addr.defaultAddress && <span className="badge badge-success text-xs">Default</span>}
                      </div>
                      <p className="text-gray-400 text-sm">{addr.phone}</p>
                      <p className="text-gray-400 text-sm">{addr.addressLine1}, {addr.city}, {addr.state} {addr.postalCode}</p>
                    </div>
                  </label>
                ))}
              </div>

              {!showAddressForm ? (
                <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-2 text-primary-400 hover:text-primary-300 text-sm transition-colors">
                  <HiOutlinePlus className="w-4 h-4" /> Add new address
                </button>
              ) : (
                <form onSubmit={handleAddAddress} className="border border-white/10 rounded-xl p-5 mt-4 space-y-4">
                  <h3 className="text-white font-semibold">New Address</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <input value={newAddress.fullName} onChange={e => setNewAddress(a => ({ ...a, fullName: e.target.value }))} placeholder="Full name *" required className="input-field col-span-2 sm:col-span-1" />
                    <input value={newAddress.phone} onChange={e => setNewAddress(a => ({ ...a, phone: e.target.value }))} placeholder="Phone *" required className="input-field col-span-2 sm:col-span-1" />
                    <input value={newAddress.addressLine1} onChange={e => setNewAddress(a => ({ ...a, addressLine1: e.target.value }))} placeholder="Address line 1 *" required className="input-field col-span-2" />
                    <input value={newAddress.city} onChange={e => setNewAddress(a => ({ ...a, city: e.target.value }))} placeholder="City *" required className="input-field" />
                    <input value={newAddress.state} onChange={e => setNewAddress(a => ({ ...a, state: e.target.value }))} placeholder="State *" required className="input-field" />
                    <input value={newAddress.postalCode} onChange={e => setNewAddress(a => ({ ...a, postalCode: e.target.value }))} placeholder="Postal code *" required className="input-field" />
                    <select value={newAddress.country} onChange={e => setNewAddress(a => ({ ...a, country: e.target.value }))} className="input-field">
                      <option>India</option><option>United States</option><option>United Kingdom</option><option>Canada</option>
                    </select>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary">Save Address</button>
                    <button type="button" onClick={() => setShowAddressForm(false)} className="btn-ghost">Cancel</button>
                  </div>
                </form>
              )}

              <button onClick={() => { if (!selectedAddress) { toast.error('Please select an address'); return }; setStep(2) }} className="btn-primary w-full mt-6 py-4">
                Continue to Payment
              </button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card p-6">
              <h2 className="text-lg font-display font-bold text-white mb-5">Payment Method</h2>
              <div className="space-y-3 mb-6">
                {PAYMENT_METHODS.map(pm => (
                  <label key={pm.value} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === pm.value ? 'border-primary-500 bg-primary-500/5' : 'border-white/10 hover:border-white/20'}`}>
                    <input type="radio" name="payment" value={pm.value} checked={paymentMethod === pm.value} onChange={() => setPaymentMethod(pm.value)} className="accent-primary-500" />
                    <div>
                      <p className="text-white font-semibold">{pm.label}</p>
                      <p className="text-gray-400 text-sm">{pm.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {/* Coupon */}
              <div className="flex gap-2 mb-6">
                <div className="relative flex-1">
                  <HiOutlineTag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="input-field pl-11 uppercase" />
                </div>
                <button onClick={validateCoupon} disabled={validatingCoupon} className="btn-secondary px-5">
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-ghost flex-1">Back</button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1 py-4">Review Order</button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="card p-6">
              <h2 className="text-lg font-display font-bold text-white mb-5">Review & Place Order</h2>
              <div className="space-y-3 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3 pb-3 border-b border-white/5 last:border-0">
                    <div className="w-14 h-14 bg-dark-600 rounded-lg overflow-hidden flex-shrink-0">
                      {item.imageUrl && <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium line-clamp-1">{item.productName}</p>
                      <p className="text-gray-400 text-xs mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-white text-sm font-bold flex-shrink-0">{formatPrice(item.subtotal)}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-ghost flex-1">Back</button>
                <button onClick={placeOrder} disabled={placingOrder} className="btn-primary flex-1 py-4">
                  {placingOrder ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order...</span> : `Place Order · ${formatPrice(total)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card p-6 h-fit sticky top-20">
          <h3 className="font-display font-bold text-white mb-5">Order Summary</h3>
          <div className="space-y-2.5 text-sm mb-5">
            {[['Subtotal', formatPrice(subtotal)], ['Discount', couponDiscount > 0 ? `-${formatPrice(couponDiscount)}` : '₹0'], ['Shipping', shipping === 0 ? 'FREE' : formatPrice(shipping)], ['GST (18%)', formatPrice(tax)]].map(([l, v]) => (
              <div key={l} className="flex justify-between"><span className="text-gray-400">{l}</span><span className={v === 'FREE' || v.startsWith('-') ? 'text-green-400' : 'text-white'}>{v}</span></div>
            ))}
          </div>
          <div className="border-t border-white/5 pt-4 flex justify-between font-bold">
            <span className="text-white">Total</span>
            <span className="text-primary-400 text-xl font-display">{formatPrice(total)}</span>
          </div>
          {subtotal < 999 && <p className="text-xs text-gray-500 mt-2">Add {formatPrice(999 - subtotal)} more for free shipping</p>}
        </div>
      </div>
    </div>
  )
}
