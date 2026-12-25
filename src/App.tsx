import { useCallback, useEffect, useState } from 'react';
import { CluesScreen } from './components/CluesScreen.tsx';
import { DealScreen } from './components/DealScreen.tsx';
import { Dialog } from './components/Dialog.tsx';
import { GuessScreen } from './components/GuessScreen.tsx';
import { Icon } from './components/Icons.tsx';
import { OwnWordsDialog } from './components/OwnWordsDialog.tsx';
import { RulesDialog } from './components/RulesDialog.tsx';
import { ScoresScreen } from './components/ScoresScreen.tsx';
import { SetupScreen } from './components/SetupScreen.tsx';
import { VerdictScreen } from './components/VerdictScreen.tsx';
import { VoteScreen } from './components/VoteScreen.tsx';
import { leaveRound, startRound } from './engine/game.ts';
import type { Table } from './engine/game.ts';
import { restoreTable } from './engine/restore.ts';
import { useBackGuard } from './hooks/useBackGuard.ts';
import { useWakeLock } from './hooks/useWakeLock.ts';
import { cryptoRng } from './lib/random.ts';
import { load, save } from './lib/storage.ts';

const KEY = 'nod-along:table';
const WORDS_KEY = 'nod-along:words';

export default function App() {
  const [table, setTable] = useState<Table>(() => restoreTable(load(KEY), load(WORDS_KEY)));
  const [sheet, setSheet] = useState<'rules' | 'leave' | 'words' | null>(null);
  const round = table.round;
  const playing = round !== null;

  const { ownWords, ...rest } = table;
  const saved = JSON.stringify(rest);
  useEffect(() => {
    save(KEY, saved);
  }, [saved]);
  useEffect(() => {
    save(WORDS_KEY, JSON.stringify(ownWords));
  }, [ownWords]);
  useWakeLock(playing);
  useBackGuard(
    playing || sheet === 'words',
    useCallback(() => setSheet((open) => (open === 'words' ? null : 'leave')), []),
  );
  // Each step starts at the top, whatever was scrolled before.
  useEffect(() => {
    // Newer browsers return a promise from scrollTo, and an effect must not return one.
    window.scrollTo(0, 0);
  }, [round?.phase, round?.turn, round?.inHand]);

  const start = (from: Table) => setTable(startRound(from, cryptoRng));
  const leave = () => {
    setSheet(null);
    setTable(leaveRound(table));
  };
  const step = { table, onChange: setTable };

  return (
    <div className="app">
      {round && (
        <nav className="topbar" aria-label="Round">
          <button type="button" className="icon-btn" onClick={() => setSheet('leave')} aria-label="Leave this round">
            <Icon name="close" />
          </button>
          <span className="brand">Nod Along</span>
          <button type="button" className="icon-btn" onClick={() => setSheet('rules')} aria-label="How to play">
            <Icon name="help" />
          </button>
        </nav>
      )}
      {!round && <SetupScreen table={table} onChange={setTable} onStart={start} onHelp={() => setSheet('rules')} onOwnWords={() => setSheet('words')} />}
      {round?.phase === 'deal' && <DealScreen {...step} round={round} />}
      {round?.phase === 'clues' && <CluesScreen {...step} round={round} />}
      {round?.phase === 'vote' && <VoteScreen {...step} round={round} />}
      {round?.phase === 'verdict' && <VerdictScreen {...step} round={round} />}
      {round?.phase === 'guess' && <GuessScreen {...step} round={round} />}
      {round?.phase === 'scores' && (
        <ScoresScreen table={table} round={round} onAgain={() => start(table)} onLeave={leave} />
      )}

      {sheet === 'words' && <OwnWordsDialog table={table} onChange={setTable} onClose={() => setSheet(null)} />}
      {sheet === 'rules' && <RulesDialog onClose={() => setSheet(null)} />}
      {sheet === 'leave' && (
        <Dialog
          title="Leave this round?"
          onClose={() => setSheet(null)}
          footer={
            <>
              <button type="button" className="btn btn-second" onClick={leave}>
                Leave
              </button>
              <button type="button" className="btn btn-main" onClick={() => setSheet(null)}>
                Keep playing
              </button>
            </>
          }
        >
          <p>
            {round?.phase === 'scores'
              ? 'This round is finished, so the points are safe.'
              : "This round won't count, and its word won't come up again. Everyone keeps the points they have."}
          </p>
        </Dialog>
      )}
    </div>
  );
}
