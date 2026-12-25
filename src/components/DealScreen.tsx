import { useCallback, useState } from 'react';
import { passPhone, takePhone } from '../engine/game.ts';
import type { Player, Round, Table } from '../engine/game.ts';
import { fitStyle, tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';
import { SecretCard } from './SecretCard.tsx';

interface DealProps {
  table: Table;
  round: Round;
  onChange: (table: Table) => void;
}

export function DealScreen({ table, round, onChange }: DealProps) {
  const player = table.players[round.turn];
  if (!player) return null;
  return (
    <main className="screen tinted" style={tintStyle(player.id)}>
      <p className="count">
        Player {round.turn + 1} of {table.players.length}
      </p>
      {round.inHand ? (
        <LookStep key={player.id} table={table} round={round} player={player} onChange={onChange} />
      ) : (
        <>
          <div className="middle">
            <Face color="#fffdf6" size="6rem" />
            <h1 className="handover">
              <span>Pass the phone to</span>
              <strong className="fit" style={fitStyle(player.name)}>
                {player.name}
              </strong>
            </h1>
            <p>No peeking, everyone else.</p>
          </div>
          <button type="button" className="btn btn-ink btn-big" onClick={() => onChange(takePhone(table))}>
            I'm {player.name}
          </button>
        </>
      )}
    </main>
  );
}

function LookStep({ table, round, player, onChange }: DealProps & { player: Player }) {
  const [shown, setShown] = useState(false);
  const [seen, setSeen] = useState(false);
  const onShow = useCallback((up: boolean) => {
    setShown(up);
    if (up) setSeen(true);
  }, []);
  const faking = round.imposters.includes(player.id);
  const last = round.turn === table.players.length - 1;

  return (
    <>
      <div className="middle">
        <h1 className="only">{player.name}, this is only for you</h1>
        <SecretCard
          word={faking ? null : round.word}
          category={table.options.showCategory ? round.category : null}
          onShow={onShow}
        />
      </div>
      <button
        type="button"
        className="btn btn-ink btn-big"
        disabled={!seen || shown}
        onClick={() => onChange(passPhone(table))}
      >
        {last ? "Done, everyone's ready" : 'Done, pass it on'}
      </button>
    </>
  );
}
