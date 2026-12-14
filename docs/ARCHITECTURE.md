# CSVERSE Architecture Overview

1. **Routing (`js/router.js`)**: Hash-based SPA router (`#/module`) that cleans up active module timers/engines on route transitions and supports direct shareable links.
2. **Visualization Engine (`js/visualization-engine.js`)**: Decouples step generation from DOM rendering. Modules push immutable step snapshots; the engine manages `play`, `pause`, `stepForward`, `stepBackward`, `reset`, and variable speed playback.
3. **Persistence (`js/storage.js`)**: Centralizes `localStorage` reads/writes for theme, explored concepts, completed modules, quiz history, solved challenges, bookmarks, and active learning time.
4. **Sandboxed Execution (`js/playground/playground.js`)**: Uses `<iframe sandbox="allow-scripts">` with `postMessage` communication to isolate user JavaScript from parent DOM and storage.
