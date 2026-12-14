type Listener = () => void;

let lockCount = 0;
let pendingUpdate: Listener | null = null;

export function acquireAppUpdateLock(): () => void {
  lockCount += 1;

  let released = false;

  return () => {
    if (released) return;

    released = true;
    lockCount = Math.max(0, lockCount - 1);

    if (lockCount === 0 && pendingUpdate) {
      const update = pendingUpdate;
      pendingUpdate = null;
      update();
    }
  };
}

export function requestAppUpdate(callback: Listener): boolean {
  if (lockCount > 0) {
    pendingUpdate = callback;
    return false;
  }

  callback();
  return true;
}