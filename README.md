# Night shift at the library

A small arcade game for the browser. Books work loose from a bookcase at the top of the screen, and you push a trolley under them to stack what you catch. Reach 150 points to win. Drop three and the shift is over.

**Play it: https://nemkonzul.github.io/book-stacker/**

## How to play

| Action | Control |
|--------|---------|
| Move the trolley | `←` `→` or `A` `D`, press and drag on the playfield, or tilt your phone |
| Start, pause, resume | `Space` or `Enter` |
| Pause, resume | `P` |
| Pause | `Esc`, or switch to another window |

- A book must land on the top of the stack, or on the trolley if the stack is empty. One that only clips the edge falls off and counts as a drop.
- Each book is worth 1 point. Once you reach 18 points, large heavy books also appear, worth 3 points each.
- From level 2, an ant rides on some of the books. Catch one of those and it scores double: 2 points, or 6 for a heavy book.
- From 100 points, a silver book falls now and then, worth 3 points. From 120, golden books fall too, worth 5.
- A black cat roams the bookcase and swats books off the shelves. From 5 points it sometimes falls off too. Catch it and it knocks the top three books off your stack, and you lose their points. Dodge it and nothing happens. Either way, you don't lose a life.
- A pink cat falls each time you first reach another 50 points (50 and 100). Catch it to win back a life you have lost. If you still have all three, it saves a book you have missed that is still on its way down. If your last life goes while a pink cat is still falling, the game waits: catch it and you play on. While a pink cat is in the air, one book fewer than usual falls at a time.
- From 5 points, a mouse sometimes runs along the shelves with the black cat after it, and often falls off. Catch it and everything falls 40% slower for 15 seconds. From level 2 the mouse is white and the slowdown lasts 20 seconds, and the wall changes shade while it does: soft mustard in level 2, deep teal in level 3, dusty lilac in level 4.
- From level 2, a white cat sometimes falls too. Catch it and it takes the top two books off your stack, but you keep their points.
- From level 2, a brown dog turns up now and then and chases the black cat off the bookcase. For 6 seconds no new books, cats or spiders come down. Books already falling still have to be caught. The dog stays away while the mouse's slowdown is running.
- There are four levels. You reach level 2 at 40 points, level 3 at 80 and level 4 at 120. Reach 150 and you win: the game ends there, so 150 is the highest score. You never drop back a level.
- From level 2, a spider sometimes dangles under the bookcase, then plunges on its thread and springs back. If it touches your stack, you lose the top books and their points, but no life. The brown spider of level 2 takes six books, and the red one with a black cross from level 3 takes eight.
- From 70 points, a bat now and then swoops past and mixes up the top 12 books of your stack: they swap places and end up crooked. You lose no points or lives.
- From 100 points, a butterfly sometimes flutters across just above your stack and is gone after 8 seconds. Touch it with the top of your stack and every book slides back over the middle of the trolley.
- From 100 points, the lamp starts to fail and the room dims in slow flickers, which makes the black cat hard to spot. It recovers if you drop back below 100. Players who have reduced motion turned on get a steady dim room instead.
- Books fall faster and more often as your score rises. From level 2 on, they come 5% less often than they otherwise would. From level 3 everything also falls 5% slower.

Tilt steering is off by default. On a phone or tablet, turn it on with the button on the title, pause or end card. iPhones ask for permission first. To change the sensitivity, edit the `TILT` values in `index.html`.

Player names, personal bests and the sound setting are saved in your browser.

## Language

The game is in English and Hungarian. Visitors in Hungary get Hungarian, based on the country the Worker reports, and everyone else gets English. The link in the corner of the title card switches language, and that choice is remembered. If the Worker can't be reached, the game uses the last detected language, or English on a first visit.

## Run it locally

The game is one HTML file with no dependencies and no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

The game works locally, but the leaderboard will say it is not reachable. The Worker only accepts browser requests from the origin set as `ALLOW_ORIGIN` in `worker/wrangler.toml`, currently `https://nemkonzul.github.io`.

## Leaderboard

The public leaderboard is a Cloudflare Worker that stores scores in Workers KV. The game shows the top ten and posts your best score when a shift ends.

The game finds the Worker through this variable in `index.html`:

```js
var BOARD_API = "https://book-stacker.nemkonzul.workers.dev";
```

If you fork the project, deploy your own Worker, put its URL here, and set `ALLOW_ORIGIN` to your site's origin. Set the variable to `""` to turn the leaderboard off.

See [worker/README.md](worker/README.md) for deployment, the API and its limits, and how to remove a score.

## How it works

- **Drawing:** The room, bookcase, books and trolley are drawn in code on a 2D canvas, with no image files. The score strip and the cards are HTML laid over it. The playfield is 480 units wide and 760 tall, scaled to fit the window. On tall phone screens it grows to as much as 1,100 units tall to fill the view.
- **Game loop:** `requestAnimationFrame` calls `frame()`, which runs `step()` to update the game and `render()` to draw it. Movement is based on elapsed time, so speed doesn't depend on the screen's refresh rate.
- **Stacking:** There is no physics engine. A book is caught if it overlaps the top of the stack by at least 26% of its own width (11 units minimum), and it keeps its offset from the trolley, up to 45 units either way. The tower's sway is only visual.
- **Difficulty:** Everything depends on the score. The base fall speed rises from 118 to 400 units per second, and the average gap between books shrinks from 1.8 to 0.6 seconds. From 26 points, two books can fall at once. Books are timed to reach the stack at least a quarter of a second apart, with more time between distant books at lower scores.
- **Input and sound:** Keyboard, mouse, touch and tilt all steer the same trolley. Sound effects are generated with the Web Audio API.
- **Scores:** Names and personal bests are kept in `localStorage`. Each name has its own random ID, which the leaderboard uses to store one best score per name in each browser.

The game script is plain ES5 in a single strict-mode function. It also relies on newer browser features such as `fetch` and Pointer Events. The CSS sets the minimum browser versions: roughly Chrome or Edge 87, Safari 14.1 and Firefox 66 (estimated, not tested). The Worker is a modern JavaScript module and runs on Cloudflare.

## Project structure

```
index.html              The whole game: markup, styles and code
worker/worker.js        Leaderboard and visitor country API
worker/wrangler.toml    Worker name, KV binding and allowed origin
worker/README.md        Leaderboard setup and API reference
```
