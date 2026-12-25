import { afterVerdict, caught, escaped, flipCards } from '../engine/game.ts';
import type { Round, Table } from '../engine/game.ts';
import { fitStyle, joinNames, tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';

export function VerdictScreen({ table, round, onChange }: { table: Table; round: Round; onChange: (t: Table) => void }) {
  const name = (id: number) => table.players.find((p) => p.id === id)?.name ?? '';
  const found = caught(round).map(name);
  const away = escaped(round).map(name);
  const several = round.accused.length > 1;

  let title: string;
  let detail: string;
  if (!round.flipped) {
    title = `You picked ${joinNames(round.accused.map(name))}`;
    detail = 'Drum roll, please.';
  } else if (!found.length) {
    title = away.length > 1 ? 'The imposters got away!' : 'The imposter got away!';
    detail = `It was ${joinNames(away)} all along.`;
  } else {
    title = found.length > 1 ? `You caught ${found.length} imposters!` : 'You caught an imposter!';
    detail = away.length ? `${joinNames(away)} got away, though.` : `Nice work spotting ${joinNames(found)}.`;
    if (round.imposters.length === 1) title = 'You caught the imposter!';
  }

  return (
    <main className="screen">
      <div className="middle" aria-live="polite">
        <h1>{title}</h1>
        <p>{detail}</p>
        {round.accused.length > 0 && (
          <div className="verdicts">
            {round.accused.map((id) => {
              const faking = round.imposters.includes(id);
              const text = !round.flipped ? name(id) : faking ? 'Imposter' : 'Innocent';
              return (
                <div key={id} className={`verdict ${round.flipped ? 'verdict-up' : ''}`} style={tintStyle(id)}>
                  <Face size="4rem" mood={!round.flipped ? 'surprised' : faking ? 'sly' : 'nod'} />
                  <strong className="fit" style={fitStyle(text)}>
                    {text}
                  </strong>
                  {round.flipped && <span>{name(id)}</span>}
                </div>
              );
            })}
          </div>
        )}
        {round.flipped && !round.accused.length && (
          <div className="verdicts">
            <div className="verdict verdict-up" style={tintStyle(round.imposters[0])}>
              <Face size="4rem" mood="sly" />
              <strong className="fit" style={fitStyle(joinNames(away))}>
                {joinNames(away)}
              </strong>
            </div>
          </div>
        )}
      </div>
      {round.flipped ? (
        <button type="button" className="btn btn-main btn-big" onClick={() => onChange(afterVerdict(table))}>
          {found.length ? `Let ${joinNames(found)} guess the word` : 'See the word and scores'}
        </button>
      ) : (
        <button type="button" className="btn btn-main btn-big" onClick={() => onChange(flipCards(table))}>
          {several ? 'Turn their cards over' : 'Turn the card over'}
        </button>
      )}
    </main>
  );
}
