# to hongdae ipgu

A 3D endless runner set on Seoul's Line 2, last train of the night. Walk to the one empty seat. The passengers get worse.

Plain HTML, CSS and JavaScript with a vendored copy of Three.js r159. No build step: serve the folder with any static server and open `index.html`.

- Swipe left/right to change lane, up to hop, down to duck (arrow keys or WASD on a computer; P pauses, R restarts)
- Dodge at the last moment for a CLOSE bonus; chains raise the multiplier
- Be in the seat's lane at the end of each car to sit down
- Fill the ring for Express (급행)
- One bump and they notice you. A second before they lose interest and you are caught

`src/core.js` rendering and film look, `src/audio.js` synthesised sound, `src/people.js` passengers, `src/train.js` carriage and scenery, `src/game.js` rules, camera and UI.
