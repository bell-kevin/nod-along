import { useEffect, useRef } from 'react';

const ours = () => (window.history.state as { nodAlong?: boolean } | null)?.nodAlong === true;

/**
 * While `active`, the phone's Back button or gesture calls `onBack` instead of
 * leaving the page, so a slip of the thumb during the pass doesn't end a round.
 */
export function useBackGuard(active: boolean, onBack: () => void): void {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  }, [onBack]);

  useEffect(() => {
    if (!active) return;
    // After a reload the extra history entry is still there; don't add a second.
    if (!ours()) window.history.pushState({ nodAlong: true }, '');
    const onPop = () => {
      window.history.pushState({ nodAlong: true }, '');
      latest.current();
    };
    window.addEventListener('popstate', onPop);
    // The one extra entry stays afterwards and the next round uses it again.
    return () => window.removeEventListener('popstate', onPop);
  }, [active]);
}
