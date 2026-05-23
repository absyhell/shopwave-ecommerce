import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { cartAPI } from '../../services'
import toast from 'react-hot-toast'

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.get()
    return data.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const addToCart = createAsyncThunk('cart/addItem', async ({ productId, quantity = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.addItem({ productId, quantity })
    toast.success('Added to cart!')
    return data.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || 'Failed to add item')
  }
})

export const updateCartItem = createAsyncThunk('cart/updateItem', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.updateItem(itemId, quantity)
    return data.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || 'Failed to update')
  }
})

export const removeFromCart = createAsyncThunk('cart/removeItem', async (itemId, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.removeItem(itemId)
    toast.success('Item removed')
    return data.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    await cartAPI.clear()
    return null
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], subtotal: 0, total: 0, totalItems: 0, loading: false, error: null },
  reducers: {
    resetCart: (state) => { state.items = []; state.subtotal = 0; state.total = 0; state.totalItems = 0 },
  },
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      if (action.payload) {
        state.items = action.payload.items || []
        state.subtotal = action.payload.subtotal || 0
        state.total = action.payload.total || 0
        state.totalItems = action.payload.totalItems || 0
      }
      state.loading = false
    }
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true })
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(fetchCart.rejected, (state) => { state.loading = false })
      .addCase(addToCart.pending, (state) => { state.loading = true })
      .addCase(addToCart.fulfilled, setCart)
      .addCase(addToCart.rejected, (state, action) => { state.loading = false; toast.error(action.payload) })
      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(removeFromCart.fulfilled, setCart)
      .addCase(clearCart.fulfilled, (state) => { state.items = []; state.subtotal = 0; state.total = 0; state.totalItems = 0 })
  },
})

export const { resetCart } = cartSlice.actions
export const selectCart = (state) => state.cart
export const selectCartCount = (state) => state.cart.totalItems

export default cartSlice.reducer
