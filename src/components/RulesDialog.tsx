import { POINTS } from '../engine/game.ts';
import { Dialog } from './Dialog.tsx';

export function RulesDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      title="How to play"
      onClose={onClose}
      footer={
        <button type="button" className="btn btn-main" onClick={onClose}>
          Got it
        </button>
      }
    >
      <ol className="steps">
        <li>
          <b>Pass the phone around.</b> When it's your turn, hold the card to see your secret word. One player's card says
          Imposter instead.
        </li>
        <li>
          <b>Give clues out loud.</b> Go around the circle, one word or a short phrase each. Prove you know the word without
          making it easy for the imposter. If you're the imposter, nod along and make something up.
        </li>
        <li>
          <b>Vote.</b> Talk it over, then on the count of three everyone points at who they think is faking.
        </li>
        <li>
          <b>One last chance.</b> An imposter who gets caught can still earn a point by naming the word.
        </li>
      </ol>
      <h3>Points each round</h3>
      <ul className="points">
        <li>
          <span>Everyone else, when the imposter is caught</span>
          <b>+{POINTS.caught}</b>
        </li>
        <li>
          <span>An imposter who gets away</span>
          <b>+{POINTS.escaped}</b>
        </li>
        <li>
          <span>A caught imposter who names the word</span>
          <b>+{POINTS.guessed}</b>
        </li>
      </ul>
      <p className="muted">
        With two or three imposters, they don't know about each other, and the group can point out that many players.
      </p>
    </Dialog>
  );
}
