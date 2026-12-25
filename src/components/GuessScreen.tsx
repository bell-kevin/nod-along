import { useState } from 'react';
import { caught, settle } from '../engine/game.ts';
import type { Round, Table } from '../engine/game.ts';
import { fitStyle, joinNames } from '../lib/look.ts';

export function GuessScreen({ table, round, onChange }: { table: Table; round: Round; onChange: (t: Table) => void }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const players = table.players.filter((p) => caught(round).includes(p.id));

  const answer = (id: number, right: boolean) => {
    const next = { ...answers, [id]: right };
    if (players.every((p) => p.id in next)) onChange(settle(table, players.filter((p) => next[p.id]).map((p) => p.id)));
    else setAnswers(next);
  };

  if (!open) {
    return (
      <main className="screen">
        <div className="middle">
          <h1>{joinNames(players.map((p) => p.name))}, what was the word?</h1>
          <p>
            {players.length > 1 ? 'One guess each' : 'One guess'}, out loud. Name it and you still earn a point. No helping,
            everyone else.
          </p>
        </div>
        <button type="button" className="btn btn-main btn-big" onClick={() => setOpen(true)}>
          Show the word
        </button>
      </main>
    );
  }

  return (
    <main className="screen">
      <div className="middle">
        <p>The word was</p>
        <h1 className="answer fit" style={fitStyle(round.word)}>
          {round.word}
        </h1>
      </div>
      <div className="stack">
        {players
          .filter((p) => !(p.id in answers))
          .map((p) => (
            <div key={p.id} className="judge">
              <p>Did {p.name} get it?</p>
              <div className="pair">
                <button type="button" className="btn btn-second btn-big" onClick={() => answer(p.id, false)}>
                  No
                </button>
                <button type="button" className="btn btn-main btn-big" onClick={() => answer(p.id, true)}>
                  Yes
                </button>
              </div>
            </div>
          ))}
      </div>
    </main>
  );
}
