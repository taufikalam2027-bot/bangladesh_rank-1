# Imported vehicle models

The runtime loader expects these compressed binary assets in this folder:

- `hanif-bus.glb.gz` — the user's Hanif bus GLB
- `decorated-truck.glb.gz` — the user's decorated truck GLB

Upload both files here using GitHub's web interface. Keep the filenames exactly as shown. The browser decompresses each gzip file and loads the embedded GLB through Three.js GLTFLoader.

The loader keeps the procedural bus as a fallback if the Hanif model is unavailable. The truck is spawned as a parked showcase vehicle until a traffic/vehicle-selection system is added.
