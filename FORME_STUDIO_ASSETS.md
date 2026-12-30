# FORME® studio photography

The five original PNGs and their full-size WebP derivatives live in `public/images/studio/`. The website prefers the quality-94 WebP files and retries the corresponding PNG on error. A 360 × 203 entrance preview fills the arch while the full-size image decodes.

| View | File stem | Dimensions | PNG bytes | WebP bytes |
| --- | --- | --- | ---: | ---: |
| Entrance | `entrance` | 1672 × 941 | 2,595,385 | 513,194 |
| Reception | `reception` | 1672 × 941 | 2,218,600 | 355,594 |
| Styling stations | `styling-area` | 1671 × 941 | 2,354,523 | 407,672 |
| Wash room | `wash-area` | 1671 × 941 | 2,277,898 | 372,146 |
| Chair | `chair-closeup` | 1671 × 941 | 2,159,664 | 312,162 |

## Composition

The entrance looks down the central aisle toward the sign. The reception crop favors the book and bottles, the styling crop follows the nearest chair, and the wash view moves toward the basin. The chair settles against the right side of the frame, leaving the wall for the booking headline on landscape screens. Portrait screens give the photograph its own space above the copy.

Edit the focal points and timing in `src/lib/studio/studioConfig.ts`. The camera moves independently inside each reveal mask. The five views are still photographs. No video, remote photography or reconstructed geometry is required.
