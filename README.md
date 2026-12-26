# Lantern Orbit

Interactive orbital laboratory for the classroom.

Set the central mass (in solar units), add bodies at a chosen distance with a tangential speed, and watch them move under inverse-square gravity. Pause, change the time scale, and compare measured periods with the Kepler prediction T² ∝ a³ / M.

Everything runs in the browser. No accounts, no network calls, setups saved only in localStorage.

## Run

Open `index.html` in any modern browser.

## What it shows

- Circular orbital speed for distance a and central mass M: approximately 2π √(M/a) AU/year.
- How changing central mass or distance changes the orbit.
- Trails of recent positions.
- Live estimate of period from the semi-major axis approximation.

## Files

- `index.html` — page structure
- `style.css` — layout and theme
- `app.js` — simulation and controls

Part of the Lantern Bench series.