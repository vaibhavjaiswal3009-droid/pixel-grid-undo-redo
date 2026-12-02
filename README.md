# Undo/Redo Pixel Grid

A 10×10 pixel grid built with React and Vite, powered by a reusable `useHistory` custom hook that implements undo/redo.

<!-- Once deployed, add this line: **Live demo:** https://your-app.vercel.app -->

## Features

- **10×10 pixel grid:** pick a color from a 7-color palette and click cells to paint.
- **Undo / Redo / Clear:** step backward and forward through changes (history capped at 100 steps) or reset the grid.
- **Keyboard shortcuts:**
  - `Ctrl + Z` / `Cmd + Z`: undo
  - `Ctrl + Y` / `Ctrl + Shift + Z` / `Cmd + Shift + Z`: redo
- **History counters:** the past and future step counts are shown on screen.

## How it works

`useHistory` stores the state as three parts: `{ past, present, future }`.

| Action | What happens |
|--------|--------------|
| `SET`  | Pushes `present` onto `past`, sets the new value, and **clears `future`** (a new edit ends the redo branch). Ignored if the value is identical to the current one. |
| `UNDO` | Moves `present` onto `future` and restores the last item of `past`. |
| `REDO` | Moves `present` onto `past` and restores the first item of `future`. |
| `RESET`| Replaces the state with a fresh value and empty history. |

Design notes:

- State is managed with `useReducer`, since all transitions act on one state object.
- Updates are **immutable**. Painting builds a new array with `grid.map(...)`, so every history snapshot stays intact.
- `set`, `undo`, `redo`, and `reset` are wrapped in `useCallback`, so they are stable and safe in `useEffect` dependency arrays.
- Keyboard listeners are added in `useEffect` and removed in its cleanup function.
- History is capped (default 100) to keep memory use bounded.

## Tech stack

React, JavaScript (ES6+), Vite, CSS

## Getting started

```bash
git clone https://github.com/vaibhavjaiswal3009-droid/pixel-grid-undo-redo.git
cd pixel-grid-undo-redo
npm install
npm run dev
```

To create a production build: `npm run build`, then `npm run preview`.

## Project structure

```
src/
├── useHistory.js   # Reusable undo/redo hook ({ past, present, future } with useReducer)
└── App.jsx         # Grid UI, color palette, and keyboard shortcut listeners
```

## Possible improvements

- Drag-to-paint that groups a whole stroke into a single history step
- Adjustable grid size
- Export the grid as an image
