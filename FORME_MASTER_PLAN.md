# FORME® — Master Plan

## 1. Project Overview

**FORME®** is a luxury editorial grooming studio and barbershop web experience combining stylized 3D cartoon characters, tactile product visualization, oversized display typography, and scroll-driven cinematic storytelling.

- **Brand voice**: Warm, confident, playful yet sophisticated, editorial.
- **Visual theme**: Light-themed warm ivory canvas (`#FFF6E9`), near-black editorial ink (`#080706` / `#17120E`), vivid burnt-orange accent (`#FF490B` / `#E94713`), and artist-specific pastel palettes in Section 05.
- Sections 01–07 are implemented. Sections 08–10 remain upcoming.

## 2. Actual Technology Stack

Verified from `package.json`:

- **Framework**: Next.js `16.5.3` (App Router, Turbopack)
- **UI**: React `19`, TypeScript `5.9` (`strict: true`)
- **Styling**: Tailwind CSS `4` (`@tailwindcss/postcss`) + modular route stylesheets in `src/app/`
- **Typography** (fully local, zero remote font requests):
  - `Anton` (`public/fonts/Anton.ttf`, loaded via `next/font/local` as `--font-anton`)
  - `Instrument Serif` regular & italic (`@fontsource/instrument-serif`, `--font-instrument`)
  - `Manrope` variable 200–800 (`@fontsource-variable/manrope`, `--font-manrope`)
- **Motion & Scroll**:
  - `gsap` `^3` + `@gsap/react` `^2` + `ScrollTrigger`
  - `lenis` `^1` (single shared instance in `SmoothScrollProvider`)
- **Icons**: `lucide-react` `^1.96.0`
- **Testing & Quality**: Playwright (`@playwright/test` `^1.51.1`, installed Google Chrome channel), ESLint `9` (`eslint-config-next`), `tsc --noEmit`

## 3. Creative Direction & Design System

### Color Tokens (`src/app/globals.css`)
- `--ivory`: `#fff6e9` (primary warm background)
- `--ink`: `#080706` (primary dark ink)
- `--orange`: `#ff490b` (brand accent)
- `--white`: `#fff`
- `--secondary`: `#48413a`

### Artist Palettes (`src/lib/artists/artists.ts`)
| Artist | Background | Display Type | Primary Ink |
| --- | --- | --- | --- |
| Marco | `#FFF6E9` | `#E94713` | `#17120E` |
| Leo | `#E5E2F4` | `#503B8B` | `#211A32` |
| Sofia | `#FBE0D1` | `#9C3829` | `#351C18` |
| Noah | `#DFE7D8` | `#274D3C` | `#172B22` |

### Typography Hierarchy
- **Oversized Display**: Anton (`400`), uppercase, native advance widths measured from `public/fonts/Anton.ttf` (2048-unit em, 1792-unit cap height viewBox). Avoid non-uniform horizontal stretching on short words.
- **Editorial Headings & Quotes**: Instrument Serif (`400`, normal & italic), tight negative tracking (`-0.035em` to `-0.055em`).
- **UI & Body**: Manrope variable (`540–750` weight), tight tracking (`-0.02em` to `-0.035em`).

## 4. Complete Section Roadmap

| Section | Name | Status | Primary Files |
| --- | --- | --- | --- |
| 01 | Hero | Complete | `src/components/hero/*`, `src/hooks/useHeroAnimation.ts`, `src/hooks/useMouseParallax.ts`, `src/app/globals.css` |
| 02 | Precision | Complete | `src/components/storytelling/PrecisionSection.tsx`, `ScissorsExperience.tsx`, `HairParticles.tsx`, `src/lib/storyGeometry.ts`, `src/app/story.css` |
| 03 | Haircut Transformation | Complete | `src/components/transformation/TransformationSection.tsx`, `src/lib/transformation/*`, `src/app/makeover.css` |
| 04 | Our Rituals / Services | Complete | `src/components/services/*`, `src/lib/services/*`, `src/hooks/useProductMotion.ts`, `src/app/services.css` |
| 05 | Meet the Artists | Complete | `src/components/artists/ArtistsSection.tsx`, `src/lib/artists/*`, `src/hooks/useArtistsTimeline.ts`, `src/hooks/useArtistParallax.ts`, `src/app/artists.css` |
| 06 | The Studio | Complete | `src/components/studio/*`, `src/lib/studio/*`, `src/hooks/useStudioTimeline.ts`, `src/app/studio.css` |
| 07 | The Inner Circle | Complete | `src/components/membership/*`, `src/lib/membership/*`, `src/hooks/useMembershipEntrance.ts`, `src/hooks/useCardSelection.ts`, `src/app/membership.css` |
| 08 | Appointment Booking | Complete (Frontend Preview Mode) | `src/components/booking/*`, `src/context/BookingContext.tsx`, `src/hooks/useAvailability.ts`, `src/hooks/useBooking.ts`, `src/lib/booking/*`, `src/app/booking.css` |
| 09 | Footer | Complete | `src/components/footer/*`, `src/lib/footer/footerConfig.ts`, `src/app/footer.css` |
| 10 | Backend & Admin Dashboard | Upcoming | Not started |

## 5. Animation Architecture

- **Single Smooth-Scroll Provider**: `src/components/providers/SmoothScrollProvider.tsx` creates one Lenis instance (`autoRaf: false, smoothWheel: false`) driven by `gsap.ticker` and synced to `ScrollTrigger.update`. Reduced-motion users skip Lenis and pinning.
- **No Nested Pins**:
  - Pin 1 (`StoryStage` / `useStoryTimeline.ts`): Hero → Precision → Haircut Transformation → Services curtain (+ desktop 7-ritual exploration).
  - Pin 2 (`ArtistsSection` / `useArtistsTimeline.ts`): Sibling container (`margin-top: -100svh`, `refreshPriority: -1`, `end: "+=3.2 * height"`, `scrub: 0.65`, `anticipatePin: 1`). Transitions Services inner layers away over an opaque ivory backdrop before revealing the intro title and four artist scenes.
  - Pin 3 uses a sibling `StudioSection` with `refreshPriority: -2` and `scrub: 0.7`. The desktop transition begins as the Artists pin ends. The five scenes take 400vh on desktop, 300vh on tablet and 220vh on phones. Reduced motion shows a gallery in document flow.
- Artist controls and Studio progress buttons use the shared Lenis instance to reach the configured timeline stops. The Studio navbar link targets the arch after the handoff from Noah.
- The Inner Circle follows the chair in document flow. Its ScrollTrigger starts when the chapter enters the viewport and uses 70svh of additional sticky travel on spacious desktops. Smaller screens use the natural scroll. The scrub controls the spread and the selection animation controls card positions independently.
- **Separated Transform Wrappers**:
  - Scroll & transition transforms live on `.artist-slide` and `.artist-type`.
  - Pointer parallax (`gsap.quickTo`, mouse/desktop only) lives independently on `.artist-image`, `.artist-type svg`, `.artist-info`, `.artist-skills`, and `.artist-button`.
- **Responsive Mobile Strategy**: Portrait and short viewports (`max-width: 899px`, `orientation: portrait`, `max-height: 639px`) disable extended pinning and render a swipeable (`touch-action: pan-y pinch-zoom`) natural-flow showcase.

## 6. Asset Inventory

- **Fonts**: `public/fonts/Anton.ttf`, `public/fonts/OFL.txt`
- **Icons**: `public/icons/badge.svg`, `public/icons/comb.svg`, `public/icons/star.svg`
- **Hero & Precision**: `public/images/barber.png`, `public/images/blade.png`
- **Transformation (`public/images/transformation/`)**: `01-before.png`, `02-trim.png`, `03-taper.png`, `04-fade.png`, `05-final.png`
- **Services (`public/images/services/`)**: `trimmer`, `beard-comb`, `razor`, `colour-bowl`, `shampoo`, `serum`, `hair-dryer` (original `.png` + lossless `.webp` copies)
- **Artists (`public/images/artists/`)**: `lead-barber`, `leo`, `sofia`, `noah` (all 1254×1254 RGBA `.png` originals + lossless `.webp` copies)
- The Studio originals and local WebP copies live under `public/images/studio/`. See [Studio assets](FORME_STUDIO_ASSETS.md).
- The membership cards in `public/images/membership/` include the original transparent PNGs and full-size WebP copies for Essential, Signature and Privé. The visible face bounds are stored in `src/lib/membership/plans.ts`.

## 7. Future Implementation Requirements

- Keep membership checkout separate from salon booking. The optional `onCheckout` callback receives only `planId` and `billingInterval`. The server must determine and validate the amount using trusted pricing data before accepting a payment. All current membership prices and allowances are demonstration values.
- Connect `StudioSection` to the future booking flow using `onBook({ artistId, selectedServiceId })`. Both identifiers are optional.
- **Section 08 (Appointment Booking)**: Connect `ArtistsSection`'s `onBook({ artistId, artistName, selectedServiceId })`, `ServiceDrawer`'s CTA, and Hero/Transformation booking buttons to the shared booking drawer/flow with real availability once backend exists.
- **Demo Data Replacement**: Service prices/durations/inclusions (`src/lib/services/services.ts`) and artist profiles (`src/lib/artists/artists.ts`) are fictional demonstration data and must be replaced with verified studio copy before production launch.
