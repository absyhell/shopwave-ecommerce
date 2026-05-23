import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: localStorage.getItem('theme') || 'dark',
    cartSidebarOpen: false,
    mobileMenuOpen: false,
    searchOpen: false,
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
      localStorage.setItem('theme', state.theme)
      document.documentElement.classList.toggle('dark', state.theme === 'dark')
    },
    setCartSidebar: (state, action) => { state.cartSidebarOpen = action.payload },
    setMobileMenu: (state, action) => { state.mobileMenuOpen = action.payload },
    setSearchOpen: (state, action) => { state.searchOpen = action.payload },
  },
})

export const { toggleTheme, setCartSidebar, setMobileMenu, setSearchOpen } = uiSlice.actions
export const selectTheme = (state) => state.ui.theme
export const selectCartSidebar = (state) => state.ui.cartSidebarOpen
export default uiSlice.reducer
