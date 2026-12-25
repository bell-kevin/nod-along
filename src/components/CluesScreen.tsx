import { clueOrder, goToVote } from '../engine/game.ts';
import type { Round, Table } from '../engine/game.ts';
import { tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';

export function CluesScreen({ table, round, onChange }: { table: Table; round: Round; onChange: (t: Table) => void }) {
  const order = clueOrder(table);
  const several = round.imposters.length > 1;
  return (
    <main className="screen">
      <div className="middle">
        <h1>{order[0].name} goes first</h1>
        <p>
          Put the phone in the middle. Go around the circle and give one clue each, just a word or a short phrase. Twice
          around is usually enough.
        </p>
        {table.options.showCategory && (
          <p className="category">
            Category: <b>{round.category}</b>
          </p>
        )}
        <ol className="order">
          {order.map((p) => (
            <li key={p.id} style={tintStyle(p.id)}>
              <Face size="1.75rem" />
              <span>{p.name}</span>
            </li>
          ))}
        </ol>
        {several && <p className="muted">There are {round.imposters.length} imposters this round.</p>}
      </div>
      <button type="button" className="btn btn-main btn-big" onClick={() => onChange(goToVote(table))}>
        We're ready to vote
      </button>
    </main>
  );
}
