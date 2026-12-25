import type { Round, Table } from '../engine/game.ts';
import { joinNames, tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';

interface ScoresProps {
  table: Table;
  round: Round;
  onAgain: () => void;
  onLeave: () => void;
}

export function ScoresScreen({ table, round, onAgain, onLeave }: ScoresProps) {
  const ranked = [...table.players].sort((a, b) => b.score - a.score);
  const fakers = table.players.filter((p) => round.imposters.includes(p.id)).map((p) => p.name);
  return (
    <main className="screen">
      <div className="middle">
        <h1>The word was {round.word}</h1>
        <p>
          {fakers.length > 1 ? 'Imposters' : 'Imposter'}: {joinNames(fakers)}
        </p>
        <ol className="scores">
          {ranked.map((p) => (
            <li key={p.id} style={tintStyle(p.id)}>
              <Face size="2rem" mood={round.imposters.includes(p.id) ? 'sly' : 'nod'} />
              <span className="player-name">{p.name}</span>
              <span className="gain">{round.gained[p.id] ? `+${round.gained[p.id]}` : ''}</span>
              <b>{p.score}</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="stack">
        <button type="button" className="btn btn-main btn-big" onClick={onAgain}>
          Next round
        </button>
        <button type="button" className="btn btn-quiet" onClick={onLeave}>
          Change players or words
        </button>
      </div>
    </main>
  );
}
