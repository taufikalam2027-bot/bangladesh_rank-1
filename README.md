# Bangladesh Rank One

A browser-based Bangladesh open-world driving and exploration simulator.

## Current development milestone

- Configurable five-slot intro sequence (first slide, three follow-up slides, large slide) with intentionally blank image slots.
- New procedural Bangladesh roadside scene: two-way highway markings, shoulders, river crossing, ponds, crop fields, rural homesteads, roadside shops, trees, highway destination boards and original in-game billboard artwork.
- Removed the old generated one-building-per-district placeholders. The 64-district selector remains a navigation prototype; its coordinates are not yet a surveyed geographic map.
- Player interaction is currently focused on walking, driving, vehicle lights, horns, weather, district navigation and exploration.

## Important scope notes

This milestone is a visual prototype, not a completed 64-district photorealistic simulator. Real district boundaries, road networks, building footprints, landmarks, traffic density, elevation and local points of interest still need to be imported from verified geographic datasets and checked district by district.

Google Maps content must not be bulk-copied into the game. The next mapping stage should use properly licensed geodata such as OpenStreetMap, official Bangladesh government datasets, and separately licensed local reference material. See [WORLD_DATA_SOURCES.md](WORLD_DATA_SOURCES.md).

The two supplied vehicle models are currently being held for optimization and import. They are too large for ordinary GitHub files (both exceed 100 MB); see [ASSET_IMPORT.md](ASSET_IMPORT.md). Do not add the original files directly to the normal Git history.

## Run

Open `index.html` through a local static server or deploy the repository to Vercel. The current project uses Three.js r128 from a CDN.

## Controls

- WASD / arrow keys: walk or drive
- Shift: run
- Space: jump
- F: enter/exit the nearby bus
- H: horn
- L: headlights
- O: bus door (when supported)
- R: rain
- M: 64-district navigation prototype
- C: cheat phone

## Planned next stages

1. Replace the 64-district prototype coordinates with real geographic data.
2. Build streamed district/area tiles and level-of-detail (LOD) assets.
3. Optimize and attach the supplied Hanif bus and decorated truck GLB models.
4. Add additional licensed Bangladesh vehicle models and accurate liveries.
5. Replace the temporary player model with the character reference the developer will provide.
6. Add realistic traffic, pedestrians, collision, vehicle physics, weather and day/night systems.
