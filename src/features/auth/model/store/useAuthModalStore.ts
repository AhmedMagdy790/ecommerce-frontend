import { create } from "zustand";

interface AuthModalState {
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}

export const useAuthModalStore = create<AuthModalState>((set) => ({
  isLoginModalOpen: false,

  openLoginModal: () => set({ isLoginModalOpen: true }),

  closeLoginModal: () => set({ isLoginModalOpen: false }),
}));