import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Table } from '../engine/game.ts';
import { MIN_OWN_WORDS, addOwnWords, removeOwnWords } from '../engine/ownWords.ts';
import { Dialog } from './Dialog.tsx';
import { Icon } from './Icons.tsx';

interface OwnWordsProps {
  table: Table;
  onChange: (table: Table) => void;
  onClose: () => void;
}

const count = (n: number) => `${n} ${n === 1 ? 'word' : 'words'}`;

/**
 * Lets several people add words in turn. A word leaves the screen as soon as
 * it's added, so the next person only sees how many there are. Looking at the
 * whole list takes a separate tap, for fixing mistakes.
 */
export function OwnWordsDialog({ table, onChange, onClose }: OwnWordsProps) {
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [last, setLast] = useState<string[]>([]);
  const [listed, setListed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const total = table.ownWords.length;
  const missing = MIN_OWN_WORDS - total;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const result = addOwnWords(table, text);
    onChange(result.table);
    setText(result.left);
    setProblem(result.problem);
    setLast(result.added);
    input.current?.focus();
  };
  const remove = (words: string[]) => {
    onChange(removeOwnWords(table, words));
    setLast([]);
  };

  return (
    <Dialog
      title="Add your own words"
      onClose={onClose}
      top
      footer={
        <button type="button" className="btn btn-main" onClick={onClose}>
          Done
        </button>
      }
    >
      <p>Add a few, then pass the phone on. The next person can't see what you typed.</p>
      <form className="add" onSubmit={add}>
        <input
          ref={input}
          data-autofocus
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setProblem(null);
          }}
          placeholder="Word or short phrase"
          aria-label="Your word"
          aria-describedby={problem ? 'word-problem' : undefined}
          autoComplete="off"
          autoCapitalize="sentences"
          enterKeyHint="done"
        />
        <button type="submit" className="btn btn-second">
          Add
        </button>
      </form>
      {problem && (
        <p id="word-problem" className="problem" role="alert">
          {problem}
        </p>
      )}
      <div className="tally" role="status">
        <span>
          {last.length > 0 && <b>Added. </b>}
          {total === 0 ? 'No words yet.' : `${count(total)} so far.`}
          {total > 0 && missing > 0 && ` ${missing} more to play with them.`}
        </span>
        {last.length > 0 && (
          <button type="button" className="btn btn-quiet" onClick={() => remove(last)}>
            Undo
          </button>
        )}
      </div>
      <p className="muted">Put commas between words to add several at once. They're kept on this phone only.</p>
      {total > 0 && !listed && (
        <button type="button" className="btn btn-quiet btn-start" onClick={() => setListed(true)}>
          Show and remove words
        </button>
      )}
      {total > 0 && listed && (
        <>
          <ul className="own-words">
            {table.ownWords.map((word) => (
              <li key={word}>
                <span>{word}</span>
                <button type="button" className="icon-btn" onClick={() => remove([word])} aria-label={`Remove ${word}`}>
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-quiet btn-start" onClick={() => setListed(false)}>
            Hide the words
          </button>
        </>
      )}
    </Dialog>
  );
}
