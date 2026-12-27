import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  isRTL: boolean;
  id?: string;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  closeLabel,
  isRTL,
  id,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="fixed inset-0 z-[var(--z-sidebar)]">
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/50 backdrop-blur-xs"
      />

      <aside
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute top-[var(--header-height)] bottom-0 flex h-[calc(100vh-var(--header-height))] w-full max-w-xs flex-col overflow-y-auto bg-surface shadow-xl ${
          isRTL ? 'right-0' : 'left-0'
        }`}
      >
        <div className="flex items-center justify-end border-b border-border p-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-control p-2 text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        {children}
      </aside>
    </div>
  );
};