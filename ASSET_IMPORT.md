# Vehicle asset import notes

Two GLB files were supplied for Bangladesh Rank One.

| Asset | Original size | Mesh vertices | Triangle faces |
|---|---:|---:|---:|
| Decorated truck | 154,947,352 bytes | 2,986,120 | 4,917,904 |
| Hanif bus | 151,462,032 bytes | 2,574,165 | 4,992,258 |

Both files contain embedded textures. Their current polygon counts and file sizes are too high for a first-pass browser deployment.

## Required import pipeline

1. Keep the originals outside the normal Git repository as source assets.
2. Create optimized copies with mesh simplification and mesh compression.
3. Produce at least three LOD versions per vehicle (high, medium, low).
4. Resize and compress textures; preserve readable livery text.
5. Test the optimized GLB files on a mid-range laptop and mobile GPU.
6. Host large optimized assets on object storage/CDN and put only their public asset URLs in the game configuration.

Suggested final object names:

- `hanif-bus-lod0.glb`
- `hanif-bus-lod1.glb`
- `hanif-bus-lod2.glb`
- `decorated-truck-lod0.glb`
- `decorated-truck-lod1.glb`
- `decorated-truck-lod2.glb`

GitHub blocks ordinary repository files larger than 100 MiB. Git LFS or external object storage is required for large binaries. For a Vercel-hosted game, use Vercel for the app and a dedicated asset CDN/object store for large world and vehicle assets.
