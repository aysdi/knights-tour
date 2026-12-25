# Knight's Tour

A small browser game about a classic chess puzzle: move the knight so that it visits all 64 squares exactly once.

**Play it here:** https://aysdi.github.io/knights-tour/

## Features

- Play the puzzle yourself, legal moves are highlighted
- Undo moves or start again at any time
- Let the solver finish the tour from your current position, your own moves stay on the board
- Change the speed of the solver animation with a slider
- Works on phones too

## How the solver works

The solver uses backtracking: it tries a move, continues from there, and goes back if it gets stuck. Trying moves in a random order would take far too long, so two ideas keep it fast:

1. **Warnsdorff's rule:** always try the square with the fewest onward moves first. Difficult squares, such as the corners, are visited early instead of being left over.
2. **Dead-end check:** if a free square can no longer be reached, or more than one free square has only one neighbour left, the tour cannot be completed. The solver then goes back immediately.

From an empty board it finds a tour for every starting square. After many moves by the player there may be no solution left, and proving that can take very long. The search therefore stops after 100,000 steps and says that it found no solution in time.

## Project structure

| File | Purpose |
| --- | --- |
| `solver.js` | Puzzle logic, independent of the page |
| `script.js` | User interface |

## Run it locally

Open `index.html` in a browser. There is nothing to install.
