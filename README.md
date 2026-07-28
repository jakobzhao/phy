# Orbit Atlas

A minimal interactive asteroid trajectory explorer.

**Live review:** https://jakobzhao.github.io/phy/

The browser renders the solar system with Three.js and propagates each selected
asteroid from JPL Small-Body Database osculating elements using a simplified
two-body Kepler model.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scientific scope

- Data source: NASA/JPL Small-Body Database
- Element epoch: JD 2461200.5 TDB
- Reference plane: ecliptic J2000
- Position unit: astronomical units, scaled for rendering
- Model: heliocentric two-body Kepler propagation

The visualization is educational. Planet sizes and marker sizes are exaggerated,
and the propagated trajectories are not suitable for navigation, close-approach
prediction, or hazard analysis.
