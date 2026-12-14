import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useSidebar } from "@/app/providers/SidebarContext";
import { createPortal } from "react-dom";
import { ModalLoading } from "./ModalLoading";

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

export default function BaseModel({
  isOpen,
  closeModal,
  isLoading,
  title,
  description,
  children,
  action,
  maxWidth = "max-w-lg"
}: BaseModelProps) {
  const [isMounted, setIsMounted] = useState(false);
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let firstFrame: number;
    let secondFrame: number;
    let unmountTimer: ReturnType<typeof setTimeout>;

    if (isOpen) {
      firstFrame = requestAnimationFrame(() => {
        setIsMounted(true);

        secondFrame = requestAnimationFrame(() => {
          setShow(true);
        });
      });
    } else {
      firstFrame = requestAnimationFrame(() => {
        setShow(false);
      });

      unmountTimer = setTimeout(() => {
        setIsMounted(false);
      }, 200);
    }

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      clearTimeout(unmountTimer);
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

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", handleEsc);

    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, closeModal]);

  if (!isMounted) return null;

  return createPortal(
    <div
      onClick={closeModal}
      className={` 
        fixed inset-0 z-[var(--z-modal-backdrop)] flex items-center justify-center p-3
        bg-[var(--overlay)] backdrop-blur-md
        transition-all duration-200
        ${show ? "opacity-100" : "opacity-0"}
        ${isExpanded || isHovered ? "lg:ms-[290px]" : "lg:ms-[90px]"}
        ${isMobileOpen ? "ms-0" : "ms-0"}
      `}
    >
      <div
        onClick={(e) => e.stopPropagation()}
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
          ${show
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-3 scale-[0.98] opacity-0"
          }
        `}
      >
  
        {/* Close Button */}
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
            shadow-[var(--shadow-xs)]
            transition-all duration-200
            hover:bg-[var(--surface-hover)]
            hover:text-[var(--text-primary)]
            active:scale-95
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand-primary)]
          "
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="shrink-0 border-b border-[var(--border)] px-5 py-5 pe-16 sm:px-7">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            {title}
          </h2>

          {description && (
            <p className="mt-1.5 text-sm leading-6 text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>

        {/* Content */}
        <div
          className="
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            px-5 py-5
            sm:px-7
          "
        >
          {isLoading ? <ModalLoading /> : children}
        </div>

        {/* Action Footer */}
        {action && (
          <div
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
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}