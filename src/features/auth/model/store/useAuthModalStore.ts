import { create } from "zustand";

type ModalStatus = "closed" | "opening" | "open" | "closing";

interface AuthModalState {
  isLoginModalOpen: boolean;
  modalStatus: ModalStatus;
  lastUpdatedAt: number | null;

  openLoginModal: () => void;
  closeLoginModal: () => void;
  setModalStatus: (status: ModalStatus) => void;
}

export const useAuthModalStore = create<AuthModalState>((set) => ({
  isLoginModalOpen: false,
  modalStatus: "closed",
  lastUpdatedAt: null,

  openLoginModal: () =>
    set({
      isLoginModalOpen: true,
      modalStatus: "opening",
      lastUpdatedAt: Date.now(),
    }),

  closeLoginModal: () =>
    set({
      isLoginModalOpen: false,
      modalStatus: "closing",
      lastUpdatedAt: Date.now(),
    }),

  setModalStatus: (status) =>
    set({
      modalStatus: status,
      lastUpdatedAt: Date.now(),
    }),
}));