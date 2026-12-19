# Home study interface

Each design loads shared/base.css, its own style.css, shared/timer.js and its own scene.js in that order. Use relative URLs and classic scripts for offline use. The root html element carries lang=fa, dir=rtl and a data-design value matching the folder. The gallery uses that identity when restoring a running clock.

## Shared behavior

- The timer updates data-state on body to idle, running, paused or completed. The data-reduced and data-dust attributes are strings containing true or false.
- The timer owns #digits and #completed, the buttons #add, #subtract, #action and #reset, and the text in #hint. Keep the countdown left-to-right. Each changing .glyph sits inside a .reel. The colon stays fixed.
- The scene controls the #slit canvas. The timer updates its accessible progress value. Scene markup supplies #settings and #proof. The latter contains #glow, #total, #pace and #grid. Each tile in the five-column grid can carry .lit, .today or .empty.
- Read window.rowzane.state() on startup and on animation frames while lighting changes. Listen for the rowzane event on window. Its detail includes mode, remaining seconds, progress and interpolated light in the range 0–1, speed, reduced, dust, chime and event.
- Only complete starts a celebration. Handle start, pause, resume, adjust, reset, options and tick without replaying it. A sync restores the current state immediately. Stop animation when the document is hidden.
- The gallery and child communicate through postMessage. The child reports readiness and state. The gallery passes controls and plays the chosen sound. Standalone designs use Bronze.

## Export and checks

The single-file exporter embeds the shared assets once and replaces relative script, stylesheet, frame and sound references. Regenerate the export after changing those references. See the [handoff](../README.md) for commands and review scope.
