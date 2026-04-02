import { create } from 'zustand'

interface UiState {
  cartOpen: boolean
  sidebarOpen: boolean
  activeModal: string | null
  toggleCart: () => void
  toggleSidebar: () => void
  setModal: (modal: string | null) => void
}

export const useUiStore = create<UiState>()((set) => ({
  cartOpen: false,
  sidebarOpen: false,
  activeModal: null,

  toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setModal: (modal) => set({ activeModal: modal }),
}))

// Named selectors
export const selectCartOpen = (s: UiState) => s.cartOpen
export const selectSidebarOpen = (s: UiState) => s.sidebarOpen
export const selectActiveModal = (s: UiState) => s.activeModal
export const selectToggleCart = (s: UiState) => s.toggleCart
export const selectToggleSidebar = (s: UiState) => s.toggleSidebar
export const selectSetModal = (s: UiState) => s.setModal
