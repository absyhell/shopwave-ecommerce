import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { wishlistAPI } from '../../services'
import toast from 'react-hot-toast'

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try { const { data } = await wishlistAPI.get(); return data.data } catch (e) { return rejectWithValue(e.message) }
})

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId, { getState, rejectWithValue }) => {
  const ids = getState().wishlist.productIds
  try {
    if (ids.includes(productId)) {
      await wishlistAPI.remove(productId)
      toast.success('Removed from wishlist')
      return { action: 'remove', productId }
    } else {
      await wishlistAPI.add(productId)
      toast.success('Added to wishlist ❤️')
      return { action: 'add', productId }
    }
  } catch (e) { return rejectWithValue(e.message) }
})

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { products: [], productIds: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        if (action.payload) {
          state.products = action.payload.products || []
          state.productIds = (action.payload.products || []).map(p => p.id)
        }
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        if (action.payload.action === 'add') {
          state.productIds.push(action.payload.productId)
        } else {
          state.productIds = state.productIds.filter(id => id !== action.payload.productId)
        }
      })
  },
})

export const selectWishlist = (state) => state.wishlist
export const selectIsWishlisted = (productId) => (state) => state.wishlist.productIds.includes(productId)
export default wishlistSlice.reducer
