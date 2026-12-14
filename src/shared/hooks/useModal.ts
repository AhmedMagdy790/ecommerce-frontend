import { useState, useCallback, useRef, useEffect } from "react";

export function useModal<T = unknown>() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [mode, setMode] = useState<"create" | "edit">("create");

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingCloseTimer();
  }, [clearPendingCloseTimer]);

  const openCreateModal = useCallback(() => {
    clearPendingCloseTimer();
    setMode("create");
    setEditingItem(null);
    setIsOpen(true);
  }, [clearPendingCloseTimer]);

  const openEditModal = useCallback(
    (item: T) => {
      clearPendingCloseTimer();
      setMode("edit");
      setEditingItem(item);
      setIsOpen(true);
    },
    [clearPendingCloseTimer]
  );

  const closeModal = useCallback(() => {
    clearPendingCloseTimer();
    setIsOpen(false);
    closeTimerRef.current = setTimeout(() => {
      setEditingItem(null);
      setMode("create");
      closeTimerRef.current = null;
    }, 200);
  }, [clearPendingCloseTimer]);

  return {
    mode,
    editingItem,
    isOpen,
    openCreateModal,
    openEditModal,
    closeModal,
  };
}