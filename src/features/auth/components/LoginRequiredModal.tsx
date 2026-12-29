import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAuthStore } from "../model/store/useAuthStore";
import { useAuthModalStore } from "../model/store/useAuthModalStore";
import { LoginForm } from "./LoginForm";

export default function LoginRequiredModal() {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isOpen = useAuthModalStore(
    (state) => state.isLoginModalOpen
  );

  const closeLoginModal = useAuthModalStore(
    (state) => state.closeLoginModal
  );

  const dialogRef = useRef<HTMLDivElement>(null);

  const setModalStatus = useAuthModalStore(
    (state) => state.setModalStatus
  );

  useEffect(() => {
    if (!isOpen || isAuthenticated) {
      setModalStatus("closed");
      return;
    }

    if (dialogRef.current?.isConnected) {
      setModalStatus("open");
    }
  }, [isOpen, isAuthenticated, setModalStatus]);

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      closeLoginModal();
    }
  }, [isAuthenticated, isOpen, closeLoginModal]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLoginModal();
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, closeLoginModal]);

  if (!isOpen || isAuthenticated) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeLoginModal();
        }
      }}
    >
     <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Login"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-card shadow-2xl"
      >
        <button
          type="button"
          onClick={closeLoginModal}
          aria-label="Close"
          className="absolute end-3 top-3 z-10 rounded-full p-2 text-text-muted transition hover:bg-background"
        >
          <X size={20} />
        </button>

        <div className="p-5 sm:p-6">
          <LoginForm variant="modal" />
        </div>
      </div>
    </div>,
    document.body
  );
}