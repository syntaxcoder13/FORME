# FORME® grooming studio

Scroll from the FORME® hero through The Art of Precision to the orange “The transformation.” title. Keep scrolling to follow five stages of a haircut, from the original curls to The Modern Quiff. Scrolling back reverses the sequence.

One ScrollTrigger pins the stage. The hero and scissors retain their original 3.5 viewport heights in landscape and 2.4 in portrait. The haircut adds 4.5 and 3.2 respectively. Lenis handles scroll input and GSAP handles scrub easing.

## Compare the cuts

Once the final style appears, press and hold the comparison control or hold Space while it has focus. Release to restore the finished look. Press Enter to toggle, or choose Before and After directly. Reduced motion removes pinning and makes comparison instant. Without JavaScript the page shows the finished portrait.

## Explore Our Rituals

“Services” and “Explore services” go directly to the first ritual. Open [the services anchor](http://127.0.0.1:3000/#services) to preview the menu. After The Modern Quiff, the ivory curtain takes one viewport height in landscape and 0.72 in portrait. Large landscape screens get another 3.15 viewport heights for the seven services on the same timeline. Short screens and phones scroll through the list naturally.

Hover or focus a row to preview a product. Use the up and down arrows, Home or End to move between services. Click or press Enter for details. Escape, the close button and a click on the backdrop dismiss the drawer. Phones support horizontal swipes and previous and next buttons. The desktop skip button goes to the end of the sequence.

Prices, durations and inclusions are demonstration data in `src/lib/services/services.ts`. “Book this ritual” opens the service details. Booking is pending in the drawer and on the haircut screen. No appointments are submitted.

## Meet the Artists

“Artists” in the navbar jumps to [the artists anchor](http://127.0.0.1:3000/#artists). After Services, a sibling pinned chapter clears the service tool and menu over an opaque ivory canvas, reveals “Meet the Artists.”, and cycles through Marco, Leo, Sofia and Noah across 3.2 viewport heights of scroll (`scrub: 0.65`, `anticipatePin: 1`, `refreshPriority: -1`).

Navigate by scrolling, clicking an artist name, using the previous/next buttons, or pressing Left, Right, Home and End. Portrait and short viewports disable pinning and switch to a swipeable vertical showcase. Desktop pointer parallax uses `gsap.quickTo` on separate transform wrappers. Booking buttons expose a reusable `onBook` callback with an accessible “Online booking coming soon” pending state.

Artist profiles in `src/lib/artists/artists.ts` are fictional demonstration content. Original RGBA artwork stays intact inside `public/images/artists/` alongside lossless WebP copies.

## Walk through The Studio

Choose [Studio](http://127.0.0.1:3000/#studio) to enter through the arch. Scroll in either direction or use the five progress marks to visit reception, the styling stations, the wash room and the signature chair. Tab and Enter work on the progress marks. Reduced motion shows all five photographs in a vertical gallery.

The scene timings, copy and focal points live in `src/lib/studio/studioConfig.ts`. The appointment button announces “Online booking coming soon” until the site supplies a booking callback.

## Explore The Inner Circle

Open [The Inner Circle](http://127.0.0.1:3000/#membership) or scroll past the final studio chair. Signature starts in front. Select a card or tier name, swipe across the deck on a phone, or use the arrow keys in the tier and billing controls. Home and End move to the first or last option.

Annual billing shows the full yearly charge, the monthly equivalent and the savings. Benefits renew each month. “Join the club” opens a summary. Escape closes it and “Change plan” returns to the selected tier. Checkout is disconnected and the plan data is for demonstration.

Edit the plans in `src/lib/membership/plans.ts` and the display calculations in `src/lib/membership/pricing.ts`. The future checkout server must price each request independently from the selected plan and interval.

## Run locally

Use Node.js 20.9 or newer and npm. Development was tested with Node.js 24.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production preview, run `npm run build` followed by `npm start`.

## Verify

```sh
npm run typecheck
npm run lint
npm run build
npm test
```

The Playwright tests use installed Google Chrome. They check the hero, focus, touch, reduced motion, JavaScript-free rendering and reverse scrolling. Makeover checks cover portrait alignment, removal of old hair pixels, a damaged image, comparison controls and viewport changes.

- `screenshots/` contains hero captures.
- `screenshots/story/` covers the scissors and orange transition.
- `screenshots/makeover/` contains 13 scroll positions each for desktop and mobile, comparison and reverse frames, and the final layout at eight viewport sizes.
- `screenshots/services/` covers the curtain, seven products, responsive layouts, full service list and details drawer.
- `screenshots/artists/` covers the four artists, transitions and controls.
- `screenshots/studio/` includes ten desktop and phone scroll positions, the four scene transitions and the final chair at ten viewport sizes.
- `screenshots/membership/` includes the chair transition, stacked and fanned cards, each selected tier, annual billing and the summary.

To run against a fresh production build in PowerShell, use `$env:TEST_PRODUCTION="1"` before `npm test`. This starts the production server on port 3100 for the tests.

## Code and artwork

- `src/app` contains the App Router page, shared layout, font setup and design tokens.
- `src/components/storytelling` contains the shared stage, Precision lettering, hair strands, hinged scissors and transformation title.
- `src/hooks/useStoryTimeline.ts` maps the haircut's 0–100% progress onto the master timeline after the orange title settles.
- `src/components/transformation` and `src/app/makeover.css` define the portrait, stage captions, progress indicator and comparison controls.
- `src/lib/transformation` registers the five PNGs against a shared face, cape and chair. Canvas masks replace the hair in stages. Clippings and highlights follow scroll progress. A separate reversible comparison runs without moving the page.
- `src/components/services` handles selection, the product stage and the native modal dialog. `src/lib/services/timeline.ts` extends the pinned story. Product poses live in `src/lib/services/productConfig.ts`, with motion in `src/hooks/useProductMotion.ts`.
- `public/images/services` keeps the seven original PNGs and lossless WebP copies for the gallery.
- `src/lib/storyGeometry.ts` measures the portrait, matches the screw positions, and calculates the blade angle and diagonal split.
- `public` contains copies of the supplied artwork and Anton font with its license. The original barber PNG includes the scissors. The match cut covers the change of artwork with a passing chrome reflection. Both halves of the free scissors use the same blade asset.
- Instrument Serif and Manrope are bundled from Fontsource through `next/font/local`. Builds need no remote font requests.
