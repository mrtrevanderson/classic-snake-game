# Classic Snake Game

A minimal browser-based implementation of the classic Snake game.

![Snake game preview](assets/snake-preview.svg)

## Features

- Grid-based snake movement
- Food spawning and snake growth
- Score tracking
- Game over on wall or self collision
- Pause/resume and restart
- Keyboard controls and on-screen mobile controls

## Run Locally

1. From the project folder:
   - `cd "/Users/TJAnderson/Documents/New project"`
2. Start a static server:
   - `python3 -m http.server 4173`
3. Open the game:
   - `http://localhost:4173/`

## Controls

- Move: `Arrow keys` or `WASD`
- Pause/Resume: `Space` (or Pause button)
- Restart: `R` (or Restart button)

## Tests

This repo includes a lightweight browser test page for core game logic.

1. Start the server (same as above)
2. Open:
   - `http://localhost:4173/test.html`

## Manual Verification Checklist

- Snake moves correctly with Arrow keys and `WASD`
- Reverse direction is blocked (no immediate 180-degree turn)
- Eating food increases length and score
- Wall collision triggers game over
- Self-collision triggers game over
- Pause/resume works
- Restart resets score and board
- On-screen controls work on narrow/mobile viewport

## Project Files

- `index.html` - Game page structure
- `styles.css` - Minimal styling
- `snake.js` - Game logic and UI wiring
- `snake.test.js` - Core logic tests
- `test.html` - Browser test runner page
