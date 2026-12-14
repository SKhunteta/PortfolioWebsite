# Regional graphics experiment

This branch applies the Alderton Quay study to the whole Sound. Run from the repository root with `python3 -m http.server 8080 --bind 127.0.0.1 --directory public`, then open [After the Rain](http://127.0.0.1:8080/after-the-rain/). Use a separate port or browser profile to isolate saved cities.

## Walkthrough

- Start under the glass at Alderton Quay, turn toward Alder & Ash, and take the train to North Basin. Check both station markers and the wet crossings.
- Compare the coach stop with the completed Sound Line in a valley town. Check the shopfronts at Alder Farm Supply, Foxglove Creamery, Stillwater Timber Exchange and Salt Gardens Market. Walk to the Port Ellis airport drop-off in the rain.
- Look back at the Bellhaven coffee shop and Spruce Books from the boardwalk. Test the different ferry hall roofs and toggle their lights.
- In Longwater, try a fjord in different weather and walk along a developed boardwalk. The forest has its own Three.js renderer, with animated normals on water, a cloud dome, ground shading and instanced cabin details.

## Implementation and limits

The main WebGL renderer derives a 512 × 512 RGBA light map from the active district's real lamps and static mesh surfaces. It reuses the same 1 MiB GPU texture and one CPU staging buffer. Inactive travel destinations keep their own source lists. The map covers the central 448 metres of each district and fades to zero near the boundary. The wet material, colour grade and reflection shaders apply beyond that area. This approximates bounce lighting. Moving actors receive up to four nearby pavement shadows. The lower-cost CPU fallback gets shared geometry and textures only.

The Blender-generated planters and lanterns are checked in. To regenerate with Blender 4.3 run `blender -b --python after-the-rain/quay-kit.py`. Run `node after-the-rain/check-district-light.mjs` for the map reset, light placement and station variants.

## Preliminary rendering comparison

Compared with 753a614 in headless Chromium 143 with WebGL 2 via SwiftShader, locked at 768 × 432. Ten camera paths, two warm-up and eight measured positions per build per path. At each position, the builds rendered in alternating order. Times cover actor animation and rendering through a synchronous one-pixel readback, excluding loading, browser presentation and simulation ticks. These short software runs do not predict device FPS.

| View | Original median ms | Branch median ms |
| --- | ---: | ---: |
| Alderton Quay | 276.3 | 264.8 |
| Alder Flats | 140.9 | 137.9 |
| Foxglove | 129.2 | 128.2 |
| Stillwater street | 144.3 | 156.7 |
| Port Ellis market | 107.5 | 97.3 |
| Airport | 113.1 | 110.5 |
| Bellhaven | 135.5 | 139.3 |
| Spruce Narrows | 157.5 | 149.5 |
| Stillwater rail | 140.2 | 138.8 |
| Alderton aerial | 185.7 | 173.7 |
| All 80 samples | 142.2 | 143.2 |

Mean draw calls fell from 219 to 164 and mean triangles from 125,223 to 108,346. Stillwater street and Bellhaven were slower in this sample. Check on mobile hardware before adopting. Watch for reflections vanishing in the distance, changes in facade detail on approach, and lighting transitions during district loading. The forest runs separately and was visually checked outside this comparison.
