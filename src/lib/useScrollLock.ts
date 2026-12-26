import { useEffect } from 'react';

let activeLockCount = 0;

interface SavedStyles {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyTouchAction: string;
  mainOverflow: string;
  mainTouchAction: string;
}

let savedStyles: SavedStyles | null = null;

function getMainScrollEl(): HTMLElement | null {
  return document.getElementById('app-main-scroll');
}

export function lockBackgroundScroll(): void {
  if (typeof document === 'undefined') return;
  if (activeLockCount === 0) {
    const mainEl = getMainScrollEl();
    savedStyles = {
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyTouchAction: document.body.style.touchAction,
      mainOverflow: mainEl ? mainEl.style.overflow : '',
      mainTouchAction: mainEl ? mainEl.style.touchAction : '',
    };

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    if (mainEl) {
      mainEl.style.overflow = 'hidden';
      mainEl.style.touchAction = 'none';
    }
  }
  activeLockCount++;
}

export function unlockBackgroundScroll(): void {
  if (typeof document === 'undefined' || activeLockCount === 0) return;
  activeLockCount--;
  if (activeLockCount === 0 && savedStyles) {
    const mainEl = getMainScrollEl();
    document.documentElement.style.overflow = savedStyles.htmlOverflow;
    document.body.style.overflow = savedStyles.bodyOverflow;
    document.body.style.touchAction = savedStyles.bodyTouchAction;
    if (mainEl) {
      mainEl.style.overflow = savedStyles.mainOverflow;
      mainEl.style.touchAction = savedStyles.mainTouchAction;
    }
    savedStyles = null;
  }
}

export function useScrollLock(locked: boolean = true, onEscape?: () => void): void {
  useEffect(() => {
    if (!locked) return;
    lockBackgroundScroll();
    return () => {
      unlockBackgroundScroll();
    };
  }, [locked]);

  useEffect(() => {
    if (!locked || !onEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onEscape();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [locked, onEscape]);
}
