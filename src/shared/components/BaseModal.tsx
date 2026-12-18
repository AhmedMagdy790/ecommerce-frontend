import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useSidebar } from "@/app/providers/SidebarContext";
import { useIsMobile } from "@/app/providers/useIsMobile";
import { ModalLoading } from "./ModalLoading";
import { useLang } from "../context/LanguageContext";

interface BaseModelProps {
  isOpen: boolean;
  closeModal: () => void;
  isLoading?: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  maxWidth?: string;
}

const SIDEBAR_EXPANDED_WIDTH = 290;
const SIDEBAR_COLLAPSED_WIDTH = 90;

export default function BaseModel({
  isOpen,
  closeModal,
  isLoading = false,
  title,
  description,
  children,
  action,
  maxWidth = "max-w-lg",
}: BaseModelProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [show, setShow] = useState(false);

  const isMobile = useIsMobile();
  const { isRTL } = useLang();

  const {
    isExpanded,
    isHovered,
    isMobileOpen,
  } = useSidebar();

  const isSidebarExpanded = isExpanded || isHovered;

  const sidebarWidth =
    isSidebarExpanded
      ? SIDEBAR_EXPANDED_WIDTH
      : SIDEBAR_COLLAPSED_WIDTH;

  const offset = isMobile ? 0 : sidebarWidth;

  useEffect(() => {
    let mountFrame = 0;
    let showFrame = 0;
    let unmountFrame = 0;
    let unmountTimer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      mountFrame = requestAnimationFrame(() => {
        setIsMounted(true);

        showFrame = requestAnimationFrame(() => {
          setShow(true);
        });
      });
    } else {
      unmountFrame = requestAnimationFrame(() => {
        setShow(false);

        unmountTimer = setTimeout(() => {
          setIsMounted(false);
        }, 200);
      });
    }

    return () => {
      cancelAnimationFrame(mountFrame);
      cancelAnimationFrame(showFrame);
      cancelAnimationFrame(unmountFrame);

      if (unmountTimer !== undefined) {
        clearTimeout(unmountTimer);
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, closeModal]);

  if (!isMounted) return null;

  const horizontalStyle: React.CSSProperties = isMobileOpen && isMobile
    ? { left: 0, right: 0 }
    : isRTL
      ? { right: offset, left: 0 }
      : { left: offset, right: 0 };

  return createPortal(
    <div
      onClick={closeModal}
      style={horizontalStyle}
      className={`
        fixed inset-y-0 z-[var(--z-modal-backdrop)]
        flex items-center justify-center
        p-3
        bg-[var(--overlay)]
        backdrop-blur-md
        transition-opacity duration-200
        ${show ? "opacity-100" : "opacity-0"}
      `}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="base-modal-title"
        onClick={(event) => event.stopPropagation()}
        className={`
          relative flex w-full flex-col
          ${maxWidth}
          max-h-[min(90dvh,850px)]
          overflow-hidden
          rounded-2xl
          border border-[var(--card-border)]
          bg-[var(--card-bg)]
          shadow-[var(--shadow-xl)]
          transition-all duration-200 ease-out
          ${
            show
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-[0.98] opacity-0"
          }
        `}
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close modal"
          className="
            absolute end-4 top-4 z-30
            flex size-9 items-center justify-center
            rounded-full
            bg-[var(--surface-secondary)]
            text-[var(--text-secondary)]
            transition-colors
            hover:bg-[var(--surface-hover)]
            hover:text-[var(--text-primary)]
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand-primary)]
          "
        >
          <X size={18} />
        </button>

        <header className="shrink-0 border-b border-[var(--border)] px-5 py-5 pe-16 sm:px-7">
          <h2
            id="base-modal-title"
            className="text-xl font-bold text-[var(--text-primary)]"
          >
            {title}
          </h2>

          {description && (
            <p className="mt-1.5 text-sm leading-6 text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </header>

        <main
          className="
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            px-5 py-5
            sm:px-7
          "
        >
          {isLoading ? <ModalLoading /> : children}
        </main>

        {action && (
          <footer
            className="
              relative z-20
              flex shrink-0 flex-wrap
              items-center justify-end gap-3
              border-t border-[var(--border)]
              bg-[var(--card-bg)]
              px-5 py-4
              sm:px-7
            "
          >
            {action}
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}