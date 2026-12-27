# Night shift at the library

A small arcade game for the browser. Books work loose from a bookcase at the top of the screen, and you push a trolley under them to stack what you catch. Drop three and the shift is over.

**Play it: https://nemkonzul.github.io/book-stacker/**

## How to play

| Action | Control |
|--------|---------|
| Move the trolley | `←` `→` or `A` `D`, or press and drag on the playfield |
| Start, pause, resume | `Space` or `Enter` |
| Pause, resume | `P` |
| Pause | `Esc`, or switch to another window |

- A book must land on the top of the stack, or on the trolley if the stack is empty. One that only clips the edge falls off and counts as a drop.
- Each book is worth 1 point. Once you reach 18 points, large heavy books also appear, worth 3 points each.
- Books fall faster and more often as your score rises.

Player names, personal bests and the sound setting are saved in your browser.

## Run it locally

The game is one HTML file with no dependencies and no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

The game works locally, but the leaderboard will say it is not reachable. The Worker only accepts browser requests from the origin set as `ALLOW_ORIGIN` in `worker/wrangler.toml`, currently `https://nemkonzul.github.io`.

## Leaderboard

The public leaderboard is a Cloudflare Worker that stores scores in Workers KV. The game shows the top five and posts your best score when a shift ends.

The game finds the Worker through this variable in `index.html`:

```js
var BOARD_API = "https://book-stacker.nemkonzul.workers.dev";
```

If you fork the project, deploy your own Worker, put its URL here, and set `ALLOW_ORIGIN` to your site's origin. Set the variable to `""` to turn the leaderboard off.

See [worker/README.md](worker/README.md) for deployment, the API and its limits, and how to remove a score.

## Project structure

```
index.html              The whole game: markup, styles and code
worker/worker.js        Leaderboard API
worker/wrangler.toml    Worker name, KV binding and allowed origin
worker/README.md        Leaderboard setup and API reference
```
