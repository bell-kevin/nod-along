import { useState } from 'react';
import { castVote } from '../engine/game.ts';
import type { Round, Table } from '../engine/game.ts';
import { joinNames, tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';

export function VoteScreen({ table, round, onChange }: { table: Table; round: Round; onChange: (t: Table) => void }) {
  const most = round.imposters.length;
  const [picked, setPicked] = useState<number[]>([]);
  const toggle = (id: number) => {
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    // With one imposter a new tap simply moves the pick. With more, the oldest pick drops off.
    else setPicked([...picked, id].slice(-most));
  };
  const names = table.players.filter((p) => picked.includes(p.id)).map((p) => p.name);

  return (
    <main className="screen">
      <div className="middle">
        <h1>Who's faking?</h1>
        <p>
          Count to three, then everyone points.{' '}
          {most === 1 ? 'Tap the player with the most fingers.' : `Tap the ${most} players with the most fingers.`}
        </p>
        <div className="suspects">
          {table.players.map((p) => {
            const on = picked.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                className="suspect"
                style={tintStyle(p.id)}
                aria-pressed={on}
                onClick={() => toggle(p.id)}
              >
                <Face size="2.1rem" mood={on ? 'surprised' : 'nod'} color={on ? '#fffdf6' : undefined} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="stack">
        <button
          type="button"
          className="btn btn-main btn-big"
          disabled={!picked.length}
          onClick={() => onChange(castVote(table, picked))}
        >
          {picked.length ? `It's ${joinNames(names)}` : 'Tap a player'}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => onChange(castVote(table, []))}>
          We can't agree
        </button>
      </div>
    </main>
  );
}
