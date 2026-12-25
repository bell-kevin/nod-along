import { useCallback, useEffect, useRef, useState } from 'react';
import { fitStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';

interface SecretCardProps {
  /** The secret word, or null for an imposter. */
  word: string | null;
  category: string | null;
  onShow: (shown: boolean) => void;
}

/**
 * One player's card. It shows its face only while a finger holds it, and it
 * covers itself the moment the finger lifts, the page is hidden or the phone
 * locks. The word isn't on the page at all while the card is covered.
 *
 * An imposter's card has the same colours, the same layout and about the same
 * amount of text as everyone else's, so a glance from across the room gives
 * nothing away.
 */
export function SecretCard({ word, category, onShow }: SecretCardProps) {
  const [shown, setShown] = useState(false);
  const finger = useRef<number | null>(null);
  const liftedAt = useRef(-Infinity);

  const turn = useCallback(
    (up: boolean) => {
      if (!up) finger.current = null;
      setShown(up);
      onShow(up);
    },
    [onShow],
  );

  useEffect(() => {
    if (!shown) return;
    const cover = () => turn(false);
    window.addEventListener('blur', cover);
    window.addEventListener('pagehide', cover);
    document.addEventListener('visibilitychange', cover);
    return () => {
      window.removeEventListener('blur', cover);
      window.removeEventListener('pagehide', cover);
      document.removeEventListener('visibilitychange', cover);
    };
  }, [shown, turn]);

  const lift = (e: React.PointerEvent) => {
    if (e.pointerId !== finger.current) return;
    liftedAt.current = e.timeStamp;
    turn(false);
  };

  const text = word ?? 'Imposter';
  return (
    <button
      type="button"
      className={`card ${shown ? 'card-up' : ''}`}
      onPointerDown={(e) => {
        if (e.button !== 0 || finger.current !== null) return;
        finger.current = e.pointerId;
        try {
          // Keeps the card up if the finger slides off its edge.
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* the finger already lifted */
        }
        turn(true);
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
      onLostPointerCapture={lift}
      onContextMenu={(e) => e.preventDefault()}
      onBlur={() => shown && turn(false)}
      onClick={(e) => {
        // Keyboards and screen readers can't hold a finger down, so for them
        // the card turns over and back. A tap's own click comes right after
        // the finger lifts and must not turn the card up again.
        if (e.detail === 0 && finger.current === null && e.timeStamp - liftedAt.current > 1000) turn(!shown);
      }}
    >
      <span className="card-face">
        {shown ? (
          <>
            <span className="card-label">{word === null ? 'You are the' : 'Your word is'}</span>
            <span className="card-word fit" style={fitStyle(text)}>
              {text}
            </span>
            <span className="card-note">
              {word === null ? 'Listen closely and blend in.' : "Hint at it, but don't say it."}
            </span>
            {category && <span className="card-category">Category: {category}</span>}
          </>
        ) : (
          <span className="card-faces" aria-hidden="true">
            <Face color="#2b6358" size="3.25rem" />
            <Face color="#2b6358" size="3.25rem" />
            <Face color="#2b6358" size="3.25rem" />
          </span>
        )}
      </span>
      {/* The thumb goes down here, so it doesn't sit on top of the word. */}
      <span className="card-pad">{shown ? 'Let go to cover it' : 'Hold here to look'}</span>
    </button>
  );
}
