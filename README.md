# Infinity Draw

[Open Infinity Draw](https://webwalker3d.github.io/Infinity-Draw/)

Draw inside the gaps between your strokes. Each new line starts at the brush width you see on screen, even when you are thousands of zoom steps from the starting view.

GitHub Pages publishes the repository root on every push to `main`. New visitors start with Alpine Echo. Choosing **New drawing** opens a blank canvas that persists across reloads. Use the canvas menu to reopen Alpine Echo.

## Run locally

With Python 3 installed, run `python3 -m http.server 8080 --bind 127.0.0.1` from the repository root. Open http://127.0.0.1:8080 in a modern browser. The app uses native JavaScript modules and has no build step or external runtime dependencies.

## Try it

1. Choose **Dive deeper** to visit the little landscape in the cabin window. Repeat to explore four scales, or choose **New drawing**.
2. Draw two lines. Scroll over the gap or pinch to zoom into it, then draw something smaller. Zoom has no preset upper or lower limit.
3. Hold Space and drag, use the middle mouse button, or pan with two fingers. Choose the cube and drag to tilt and rotate the drawing plane.
4. Press **0** to return home. Use **Find last stroke** in the canvas menu to return to the end of your latest mark at its original drawing scale.

Use **P** for the pen, **E** for the eraser, **H** for the hand, and **R** for rotation. Use Ctrl or Command with Z to undo and add Shift to redo.

The browser saves one editable canvas in local storage. Replacing it or clearing site data removes the drawing. **Export** saves a PNG of the current view without the dot grid. Browser storage, memory, and rendering speed limit practical drawing size and depth.

## Development

Run `node --test` with Node.js 22.18 or newer. The tests cover extreme scale changes, polygon clipping, and inverse projection. To check input behavior, draw in a tilted view, zoom under the pointer, undo and redo an erasure, and reload the page.

The drawing lies on a single plane in 3D space. The renderer uses orthographic projection, variable-precision integer coordinates, and viewport clipping before rasterization. The sample landscape is procedurally drawn in `src/art.js`.

[Infinity Draw by Blaine Bouvier](https://github.com/WebWalker3D/Infinity-Draw) is distributed under the [Common Public Attribution License 1.0](LICENSE).
