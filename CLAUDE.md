# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Vanilla JS Tetris on HTML5 Canvas. No dependencies, `package.json`, build, lint or tests; verify changes by playing in a browser. Docs (`README.md`), UI text and `lang` are Spanish (HUD labels are English).

## Commands

```powershell
start index.html               # open directly
python -m http.server 8000     # or: npx serve .
```

## Architecture

Game logic is in `game.js` (block skins in `skins.js`, loaded before it), a classic script (not a module) using module-level mutable state, started by `init()` (also the restart handler).

- `board` is a `ROWS × COLS` matrix: `0` empty, `1–8` piece type (`8` = hollow 3×3 "tuerca"). The same index keys `PIECES` and each skin's `colors` palette (`SKINS` in `skins.js`), and is the value stored in each shape's cells, so adding or reordering pieces means updating `PIECES` and every palette.
- Movement is validated by calling `collide(shape, x, y)` before mutating `current`. Gravity (`loop`), `softDrop` and `hardDrop` all end in `lockPiece` → `merge` → `clearLines` → `spawn`; `spawn` detects game over.
- Rendering: `draw()` repaints the board canvas every frame; the next-piece canvas is repainted only in `spawn`. HUD DOM is updated only via `updateHUD()`.
- Pause and game over share the single `#overlay` element.
- Canvas sizes are hardcoded in `index.html`: `#board` must equal `COLS × BLOCK` by `ROWS × BLOCK`; `drawNext` assumes a 4×4 grid of 30px cells.
