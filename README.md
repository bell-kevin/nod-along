# Nod Along

Play it here: <https://bell-kevin.github.io/nod-along/>

An imposter word game for 3 to 12 people and one phone. Everyone privately sees the same secret word, except the imposter, who has to nod along and pretend. Take turns giving clues, then point at whoever you think is faking.

It runs in the browser on any phone, tablet or computer. There's nothing to install, no account, no ads and no tracking, and it's free and open source.

## How to play

1. **Pass the phone around.** The screen says whose turn it is. When you have the phone, hold the card to see your secret word. One player's card says Imposter instead. Let go and the card covers itself, then pass the phone on.
2. **Give clues out loud.** The screen picks who goes first. Go around the circle, one word or a short phrase each, about twice. Prove you know the word without making it easy for the imposter.
3. **Vote.** On the count of three, everyone points at who they think is faking. Tap the player with the most fingers and turn their card over.
4. **One last chance.** A caught imposter gets one guess at the word.

### Points

| What happened | Who scores | Points |
| --- | --- | --- |
| The group caught an imposter | Everyone who wasn't faking | 1 |
| An imposter got away | That imposter | 2 |
| A caught imposter named the word | That imposter | 1 |

If the group can't agree on anyone, the imposter gets away.

### Options

- **Word lists:** twelve family-friendly lists, from animals to Christmas, with 480 words. A word doesn't come up again until the lists you picked run out.
- **Your own words:** add family names, inside jokes or anything else your group knows. Pass the phone so several people can add some: each word leaves the screen as soon as it's added. With five or more, they become one more list, called "Our own words", and you can play with only that one. The words are kept on that phone and never sent anywhere.
- **Show the category:** on by default. Everyone sees it, so the imposter has something to go on. Turn it off for a harder game.
- **How many imposters:** one, two or three. It takes at least 6 players to have two and 9 to have three, so there's never more than one for every three players. Imposters don't know about each other.

## Keeping the secret

- The word is on the page only while a finger holds the card. Letting go, switching apps or locking the phone covers it.
- Once a player taps Done, there's no way back to their card. The phone's Back button asks before leaving a round.
- Every card has the same colours and layout, so nobody can tell an imposter's card from across the room.
- Who fakes it and who goes first are drawn separately, so going first is never a hint.
- If the page is closed in the middle of a round, it comes back at the pass screen, with the card covered.

## Offline

After the first visit, the phone keeps a copy of the game, so it opens and plays with a weak signal or none. Players, scores, your own words and the round in progress are saved on the phone and never leave it. Clearing the browser's data for the site clears them too.

## Running it yourself

You need Node.js 22.18 or newer.

```bash
npm ci          # install exactly what package-lock.json lists
npm run dev     # start a local server with live reload
npm test        # run the rules tests
npm run build   # type check, then build the site into dist/
```

Every push to `main` runs the tests and the build, then publishes the site to GitHub Pages.

### How the code is laid out

- `src/engine`: the rules, with no browser code. `game.ts` runs a round, `words.ts` holds the word lists, `ownWords.ts` handles the words players add, and `restore.ts` checks a saved game before using it.
- `src/components`: one file per screen. `SecretCard.tsx` is the card that shows itself only while it's held.
- `src/hooks`: keeping the screen on, and catching the Back button.
- `src/sw.js`: the offline copy. The build fills in its file list.
- `tests`: the rules, word list and saved game tests, run with Node's built-in test runner.

Built with React, TypeScript and Vite.

## Contributing

Bug reports, new words and pull requests are welcome. Words should be plain, family friendly, free of brand names, and easy to hint at in a word or two. Please run `npm run lint`, `npm test` and `npm run build` before you open a pull request.

## License

Nod Along is free software: you can redistribute it and change it under the terms of the [GNU Affero General Public License](LICENSE), version 3 or, if you prefer, any later version. It comes with no warranty. If you run a changed version as a website, the license asks you to offer its source code to the people who use it.
