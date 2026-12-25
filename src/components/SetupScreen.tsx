import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  MAX_NAME,
  MAX_PLAYERS,
  MIN_PLAYERS,
  MOST_IMPOSTERS,
  addPlayer,
  availableLists,
  canStart,
  chosenLists,
  imposterCount,
  maxImposters,
  movePlayerUp,
  nameProblem,
  playersFor,
  removePlayer,
  resetScores,
  setOptions,
} from '../engine/game.ts';
import type { Table } from '../engine/game.ts';
import { MIN_OWN_WORDS, OWN_ID, OWN_NAME, ownList, ownWordsLeft } from '../engine/ownWords.ts';
import { tint, tintStyle } from '../lib/look.ts';
import { Face } from './Face.tsx';
import { Icon } from './Icons.tsx';

interface SetupProps {
  table: Table;
  onChange: (table: Table) => void;
  onStart: (table: Table) => void;
  onHelp: () => void;
  onOwnWords: () => void;
}

export function SetupScreen({ table, onChange, onStart, onHelp, onOwnWords }: SetupProps) {
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { players, options } = table;
  const full = players.length >= MAX_PLAYERS;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const why = nameProblem(table, name);
    setProblem(why);
    if (!why) {
      onChange(addPlayer(table, name));
      setName('');
    }
    input.current?.focus();
  };

  // A name typed but not added yet still counts when they tap Start.
  const ready = name.trim() && !nameProblem(table, name) ? addPlayer(table, name) : table;
  const missing = MIN_PLAYERS - ready.players.length;
  const start = () => {
    setName('');
    onStart(ready);
  };

  const toggle = (id: string) => {
    const on = options.categories.includes(id);
    const categories = on ? options.categories.filter((c) => c !== id) : [...options.categories, id];
    onChange(setOptions(table, { categories }));
  };
  const lists = availableLists(table);
  const allOn = chosenLists(table).length === lists.length;
  const own = table.ownWords.length;
  const ownLeft = ownWordsLeft(table);
  const most = maxImposters(players.length);
  const count = imposterCount(table);

  return (
    <main className="setup">
      <header className="hero">
        <div className="hero-faces" aria-hidden="true">
          <Face color={tint(1)} size="3.25rem" />
          <Face color={tint(3)} size="3.25rem" mood="sly" />
          <Face color={tint(2)} size="3.25rem" />
        </div>
        <h1>Nod Along</h1>
        <p>One phone, one secret word, and one imposter who has no idea what it is.</p>
        <button type="button" className="btn btn-quiet" onClick={onHelp}>
          <Icon name="help" /> How to play
        </button>
      </header>

      <section className="panel" aria-labelledby="who">
        <h2 id="who">Who's playing?</h2>
        <p className="muted">Add {MIN_PLAYERS} or more, in the order you're sitting.</p>
        {players.length > 0 && (
          <ul className="players">
            {players.map((p, i) => (
              <li key={p.id} style={tintStyle(p.id)}>
                <Face size="2rem" />
                <span className="player-name">{p.name}</span>
                {p.score > 0 && <span className="player-score">{p.score}</span>}
                <button
                  type="button"
                  className="icon-btn"
                  disabled={i === 0}
                  onClick={() => onChange(movePlayerUp(table, p.id))}
                  aria-label={`Move ${p.name} up`}
                >
                  <Icon name="up" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onChange(removePlayer(table, p.id))}
                  aria-label={`Remove ${p.name}`}
                >
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {!full && (
          <form className="add" onSubmit={add}>
            <input
              ref={input}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setProblem(null);
              }}
              maxLength={MAX_NAME}
              placeholder="Name"
              aria-label="Player's name"
              aria-describedby={problem ? 'name-problem' : undefined}
              autoComplete="off"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
            />
            <button type="submit" className="btn btn-second">
              Add
            </button>
          </form>
        )}
        {problem && (
          <p id="name-problem" className="problem" role="alert">
            {problem}
          </p>
        )}
        {players.some((p) => p.score > 0) && (
          <button type="button" className="btn btn-quiet" onClick={() => onChange(resetScores(table))}>
            Set scores back to zero
          </button>
        )}
      </section>

      <section className="panel" aria-labelledby="how-many">
        <h2 id="how-many">How many imposters?</h2>
        <p className="muted">The more people playing, the more you can have.</p>
        <div className="counts" role="group" aria-labelledby="how-many">
          {Array.from({ length: MOST_IMPOSTERS }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={count === n}
              disabled={n > most}
              onClick={() => onChange(setOptions(table, { imposters: n }))}
            >
              <b>{n}</b>{' '}
              <span>{n > most ? `Needs ${playersFor(n)} players` : n === 1 ? 'imposter' : 'imposters'}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="words">
        <div className="panel-head">
          <h2 id="words">Words about</h2>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => onChange(setOptions(table, { categories: allOn ? [] : lists.map((c) => c.id) }))}
          >
            {allOn ? 'Clear all' : 'Pick all'}
          </button>
        </div>
        <div className="chips">
          {lists.map((c) => {
            const on = options.categories.includes(c.id);
            return (
              <button key={c.id} type="button" className="chip" aria-pressed={on} onClick={() => toggle(c.id)}>
                {c.name}
              </button>
            );
          })}
          {own > 0 && !ownList(table) && (
            <button key={OWN_ID} type="button" className="chip" disabled>
              {OWN_NAME}: needs {MIN_OWN_WORDS}
            </button>
          )}
        </div>
        <div className="own">
          <button type="button" className="btn btn-second" onClick={onOwnWords}>
            {own ? 'Add more of your own words' : 'Add your own words'}
          </button>
          <p className="muted">
            {own === 0
              ? 'Family names, inside jokes, anything your group knows.'
              : `You have ${own} so far${own > ownLeft ? `, and ${ownLeft || 'none'} still to play` : ''}.`}
          </p>
        </div>
      </section>

      <section className="panel" aria-labelledby="options">
        <h2 id="options">Options</h2>
        <label className="option">
          <span>
            Show the category
            <small>Everyone sees it, so the imposter has something to go on.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={options.showCategory}
            onChange={(e) => onChange(setOptions(table, { showCategory: e.target.checked }))}
          />
        </label>
      </section>

      <div className="start-bar">
        <button type="button" className="btn btn-main btn-big" disabled={!canStart(ready)} onClick={start}>
          {missing > 0
            ? `Add ${missing} more ${missing === 1 ? 'player' : 'players'}`
            : chosenLists(table).length === 0
              ? 'Pick some words'
              : 'Start a round'}
        </button>
      </div>

      <footer className="foot">
        Free and open source, under the AGPL-3.0 license.{' '}
        <a href="https://github.com/bell-kevin/nod-along">Get the source code</a>
      </footer>
    </main>
  );
}
