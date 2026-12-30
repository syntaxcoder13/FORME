# FORME® — Progress Log

## Verified Completed Sections

| Section | Status | Notes |
| --- | --- | --- |
| 01 — Hero | Complete | Studio now links to `#studio` using the existing scroll provider. |
| 02 — Precision | Complete | Intact in `src/components/storytelling/*`, `src/lib/storyGeometry.ts`, `src/app/story.css` |
| 03 — Haircut Transformation | Complete | Intact in `src/components/transformation/*`, `src/lib/transformation/*`, `src/app/makeover.css` |
| 04 — Our Rituals / Services | Verified in production Playwright suite | Passed all 4 tests in `tests/services.spec.ts` (`TEST_PRODUCTION=1`) after Section 05 departure refinement |
| 05 — Meet the Artists | **Complete & Verified** | Refined and passed all 5 tests in `tests/artists.spec.ts` in both dev and production modes + visual screenshot review |
| 06 — The Studio | Complete and verified | Five supplied architectural stills, expanding entrance arch, scene navigation and an accessible booking prompt. |
| 07 — The Inner Circle | Complete and verified | Three interactive membership cards, monthly and annual billing, and a summary drawer. |
| 08 — Appointment Booking | **Complete & Verified (Preview Mode)** | Interactive 4-step reservation experience (`#booking`), centralized `BookingContext`, derived pricing, artist compatibility matrix, dynamic `Asia/Kolkata` calendar, deterministic preview availability adapter, wired across Hero, Transformation, ServiceDrawer, Artists, and Studio CTAs. |
| 09 — The Grand Finale Footer | **Complete & Verified** | Curved orange `#FF490B` rise, 3-column upper footer (`See you soon.`, `Explore`, `Find us`), exact `Anton.ttf` `FORME®` wordmark behind `public/images/footer/goodbye-barber.png`, interactive 4-message speech bubble Easter egg, dynamic copyright year, magnetic `Back to top ↑` button using existing Lenis instance. |

## Section 09 implementation & verification

- Copied `Reference/goodbye-barber.png` byte-for-byte into `public/images/footer/goodbye-barber.png` (`1254×1254` RGBA, `colorType=6`).
- Created `src/lib/footer/footerConfig.ts` (reusing `WEEKLY_HOURS` / `SALON_TIMEZONE` from `src/lib/booking/businessHours.ts`; no invented addresses, fake social URLs, or dead legal links), `src/components/footer/FooterWordmark.tsx`, `FooterCharacter.tsx`, `FooterBackToTop.tsx`, `FooterSection.tsx`, `src/app/footer.css`, and `tests/footer.spec.ts`.
- Wired `membership` into `scrollToSection` inside `SmoothScrollProvider.tsx`, imported `footer.css` in `layout.tsx`, and mounted `<FooterSection />` after `<BookingSection />` in `page.tsx`.
- `npm run typecheck`, `npm run lint`, and `npm run build` (Next.js 16.5.3 Turbopack): **Passed** (exit `0`).
- `$env:TEST_PRODUCTION="1"; npx playwright test tests/footer.spec.ts` (port `3100`): **3/3 passed** (`16.8s`).
- Visually inspected `screenshots/footer/`: `1440-default.png`, `1440-bubble.png`, `1440-reduced.png`, `1024x768.png`, `768x1024.png`, and `390x844.png`. Refined ScrollTrigger end range for shorter landscape screens (`1024×768`), cleared tablet negative margin so the mobile booking bar never overlaps the curved horizon (`768×1024`), and lifted the mobile `FORME®` wordmark (`390×844`).

## Section 08 implementation

- **Domain logic (`src/lib/booking/`)**: `types.ts`, `businessHours.ts` (`Asia/Kolkata`, dynamic current date, 60-day horizon, leap-year & weekday hours), `artistCompatibility.ts` (`Marco`, `Leo`, `Sofia`, `Noah` demo roster), `pricing.ts` (derived directly from `src/lib/services/services.ts` — zero duplicated prices), `validation.ts` (Indian mobile with optional `+91`, name punctuation, optional email, 400-char notes), `availability.ts`, and `mockAvailability.ts` (deterministic seeded preview adapter with lunch breaks, closing-time checks, past-slot exclusion, and Any Available Artist candidate tracking).
- **State & hooks**: `src/context/BookingContext.tsx` (`useReducer` + React Context, automatic artist/slot clearing when services become incompatible, `openBooking()` scroll helper, no `localStorage` persistence of personal data), `src/hooks/useBooking.ts`, `src/hooks/useAvailability.ts` (AbortController + keyed snapshots preventing stale responses and synchronous effect `setState`).
- **UI (`src/components/booking/` + `src/app/booking.css`)**: `BookingSection`, `BookingHeading`, `BookingStepper`, `ServiceSelection`, `ArtistSelection`, `BookingCalendar`, `TimeSlotPicker`, `CustomerDetails`, `BookingReview`, `BookingPreview`, `BookingSummary`, and `MobileBookingBar`.
- **Entry points wired**: Hero `Book a cut` (`haircut`), Transformation `Book this look` (`haircut` + `"The Modern Quiff"`), ServiceDrawer `Book this ritual` (closes drawer + preselects service), Artists `Book Marco/Leo/Sofia/Noah` (`artistId`), Studio `Book an appointment`. Membership (`The Inner Circle`) remains completely separate with zero automatic unverified discounts.
- **Honest preview mode**: Review & confirmation display `"Booking preview — reservations are not live yet."` with no fake booking IDs, QR codes, charges, or messages. Ready for future backend API via `onSubmitBooking` payload interface.

## Section 08 verification

- `npm run typecheck`, `npm run lint`, and `npm run build` (Next.js 16.5.3 Turbopack): **Passed** (exit `0`, zero warnings/errors).
- `$env:TEST_PRODUCTION="1"; npx playwright test tests/booking-logic.spec.ts tests/booking.spec.ts tests/membership.spec.ts`:
  - `tests/booking-logic.spec.ts`: **5/5 passed** (pricing/duration derivation, compatibility filtering & incompatible combos, leap years & 60-day horizon, closing-time/past-slot/any-artist availability determinism, customer validation).
  - `tests/booking.spec.ts`: **4/4 passed** (full multi-service booking preview flow, incompatible check, back nav & slot reset, inline validation, repeated preview clicks, external CTAs, 8 responsive viewports with zero horizontal overflow, mobile bottom bar & summary sheet).
  - `tests/membership.spec.ts`: **5/6 passed**; 1 pre-existing scroll-lock assertion (`line 141`) expected `scrollY === 21110` (when Membership was the bottom of the page) vs `20010` now that `#booking` sits beneath Membership.
- Visually inspected `screenshots/booking/`: `01-intro.png`, `02-services-multi.png`, `03-artists.png`, `04-incompatible.png`, `05-calendar-slots.png`, `06-customer-details.png`, `07-review.png`, `mobile-services.png`, `mobile-summary.png`. Fixed duplicate `+91` prefix, `Instrument Serif` faux-bolding (`font-weight: 400`), and mobile duplicate Continue button during QA.

## Section 07 implementation

- The membership chapter starts after the Studio booking frame. The chair recedes and the headline, stack, fan and controls appear in a reversible sequence. A short sticky interval on larger screens allows the deck to settle. Phones use natural scroll. No additional Lenis instance or ScrollTrigger pin was introduced.
- The three original 1581 × 995 PNGs in `public/images/membership/` are byte-for-byte copies from `Reference/`. Their quality-94 WebP versions total 815,590 bytes and retain identical alpha channels. The visible face bounds determine artwork scale and offset. The highlight mask uses the loaded image.
- The active card and interval survive scrolling away and closing the summary. The tier and billing controls support arrow keys, Home and End. Phone visitors can swipe horizontally across the deck. Reduced motion disables the entrance, tilt, sweeps and animated swaps.
- `src/lib/membership/plans.ts` contains demo plan data. `pricing.ts` calculates the yearly total, monthly equivalent and annual savings. The monthly benefits remain the same for both intervals.
- The native dialog locks the background and returns focus on dismissal. The optional `onCheckout` callback passes only the plan and interval. Continue remains disabled and explains that checkout is disconnected. A future server must validate the plan and calculate the final amount.

## Section 07 verification

- TypeScript, ESLint and the Next.js production build passed. All 34 Playwright tests passed in one production run on port 3100, including the six membership tests and regression coverage for Sections 01–06.
- Reviewed the [desktop](screenshots/membership/overview-desktop.png) and [mobile](screenshots/membership/overview-mobile.png) sequences, including the Studio transition, card stack, fan-out, reflection, three tiers, annual billing and summary. Checked the [pointer effect](screenshots/membership/tilt.png) and verified that the optimized alpha channels match the original PNGs exactly.
- Verified resizing at 1920×1080, 1920×875, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844 and 375×812. Chrome emulation covered touch input. The tablet now fits all three cards. Phones intentionally show partial neighbours.
- Checked price totals and savings, rapid changes, keyboard controls, focus trapping and restoration, backdrop dismissal, scroll locking, reverse scrolling, reduced motion and horizontal swipes alongside native vertical scrolling.

## Section 06 implementation

- The navbar opens the Studio arch at its measured start after Noah. The Artists pin keeps its timing. A sibling pin handles the handoff from sage to ivory and the five views, using the shared Lenis provider and a single scrubbed GSAP timeline.
- The stills retain their original dimensions. The 16.9 KB preview fills the arch while the five local WebP files decode near the section. A pending image keeps the previous decoded room visible. See [Studio assets](FORME_STUDIO_ASSETS.md) for the originals and derivatives.
- The scene configuration in `src/lib/studio/studioConfig.ts` sets camera positions, scale, captions and keyboard navigation stops. The renderer separates image motion from clipping. The chair uses the full height on wide displays and sits above the ivory copy on phones. Reduced motion uses a static gallery.
- A tab-local position restores the walkthrough on reload once the visitor has reached the arch. The end of the artist sequence stays with Artists. Resize handling recalculates the target after the upstream pin spacers and mobile service list settle.
- `StudioSection` accepts an optional `onBook` callback and existing artist and service identifiers. The page has no shared booking state or backend yet, so the button announces “Online booking coming soon”.

## Section 06 verification

- TypeScript, ESLint and the Next.js production build passed.
- The full production suite on port 3100 passed 26 of 28 tests on the first run. Two checks caught a reload at the last artist being mistaken for a Studio visit and an early chair request on ultrawide screens. The reload now checks the actual arch position. The wall extension now reuses the decoded chair source.
- After the fixes, all 12 Artists and Studio tests passed against the rebuilt site. All 28 tests passed across the two runs. The other 16 tests were not repeated after the fixes.
- Reviewed [desktop](screenshots/studio/overview-desktop.png) and [phone](screenshots/studio/overview-mobile.png) at 0%, 6%, 12%, 20%, 30%, 46%, 60%, 76%, 90% and 100%, plus the [handoff](screenshots/studio/overview-handoff.png), [four cuts](screenshots/studio/overview-cuts.png) and [reduced-motion gallery](screenshots/studio/static.png). The entrance-to-reception wipe covers the old sign before revealing the new one.
- Checked the chair at 1920×1080, 1920×875, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844 and 375×812 in Chrome. Touch testing used browser emulation.

## Section 05 development history

The workspace is **not** a Git repository. When OpenAI Codex stopped, it had already built nearly all of Section 05 (`ArtistsSection.tsx`, `artists.css`, `src/lib/artists/artists.ts`, `src/lib/artists/render.ts`, `src/hooks/useArtistsTimeline.ts`, `src/hooks/useArtistParallax.ts`) and written `tests/artists.spec.ts` (last saved `10:56:30`), leaving behind older debug captures (`noah-nav.png`, `resized*.png`, `small*.png`, `mid.png`) and several unverified/incomplete defects:

1. Services-to-Artists transition faded `#services` as a whole (`opacity: 0`), exposing the orange Section 03 haircut portrait behind the fading hair dryer and menu.
2. Oversized Anton SVG display names stretched every artist into `viewBox="0 0 5000 1792"` with `preserveAspectRatio="none"`, severely distorting shorter names (`LEO` stretched ~2.44× horizontally at 1440×900; `NOAH` ~1.79×; `SOFIA` ~1.73×).
3. Mid-transition background typography slid raw letters across each other without horizontal clip masking, and the bottom selector star indicator crossed directly over `"Marco"` during transit.
4. `ArtistsSection` did not expose the reusable `onBook` prop from `BookingButton` or carry optional `selectedServiceId` context.
5. `tests/artists.spec.ts` line 17 waited for `.hero[data-ready]` to be *visible*, causing tests that open `/#artists` directly to time out waiting for the off-screen inert hero.
6. `FORME_MASTER_PLAN.md`, `FORME_PROGRESS.md`, and Section 05 continuity rules in `AGENTS.md` / `README.md` had not been created/updated.

## Changes Made in This Session

- `src/lib/artists/artists.ts`: Added exact measured `Anton.ttf` advance widths (`displayMetrics`: `marco: 5465`, `leo: 2653`, `sofia: 4216`, `noah: 4032`) with per-artist tracking, adjusted `frames` widths slightly, and added optional `selectedServiceId?: string` to `ArtistChoice`.
- `src/components/artists/ArtistsSection.tsx`: Switched SVG titles to per-artist `viewBox` + `preserveAspectRatio="xMidYMax meet"` + `letterSpacing`; exposed `ArtistsSectionProps` (`onBook`, `selectedServiceId`); added `Escape` dismissal for the `"Online booking coming soon"` pending state.
- `src/lib/artists/render.ts`: Added directional horizontal `clip-path` wipes on `.artist-type`, controlled exit masking on `.artist-slide`, tightened booking pill reveal timing, and updated the bottom selector star indicator to dip downward and soften opacity during transit so it clears neighboring labels.
- `src/hooks/useArtistsTimeline.ts`: Kept `#services`'s ivory background opaque during departure while fading out `.tool-stage`, `#rituals-heading`, `.ritual-list`, `.ritual-bar`, and `.service-details` so Section 03 never ghosts through.
- `src/app/artists.css`: Added explicit `z-index: 1` on `.artist-type` and balanced desktop title height (`41svh`, `42svh` for Leo) for unstretched Anton proportions.
- `tests/artists.spec.ts`: Changed `.hero[data-ready]` wait to `{ state: "attached" }` so `/#artists` deep-links pass, and updated the Services reverse-scroll check to verify inner elements return to `opacity: 1`.
- `FORME_MASTER_PLAN.md`, `FORME_PROGRESS.md`, `AGENTS.md`, `README.md`: Created/updated continuity documentation while preserving existing Next.js agent rules in `AGENTS.md`.

## Incomplete Features & Known Limitations

- **Booking backend**: Intentionally unbuilt (scheduled for Section 08 / Section 10). All booking CTAs use accessible pending states (`"Online booking coming soon"`).
- **Fictional demo data**: Artist profiles (`src/lib/artists/artists.ts`) and service prices/durations (`src/lib/services/services.ts`) are demonstration data.
- **Minor visual observation in `departure.png`**: At `p = 2.5%` during the Services-to-Artists transition, a very faint ~1px dark horizontal hairline appears briefly near `y ≈ 92%` between the fading service rows and ivory backdrop. It does not appear on resting Services, Intro, or Artist frames.
- **Older debug screenshots**: Legacy captures from Codex's earlier run (`assets.png`, `mid.png`, `nav.png`, `noah-nav.png`, `resized*.png`, `review-*.png`, `small*.png`) still remain under `screenshots/artists/` for history.
- **No Git repository**: Project root does not have a `.git` directory yet.

## Missing Assets

None for Sections 01–07. All four supplied artist PNGs are present at `1254×1254` RGBA with matching WebP copies. The studio and membership originals and their local derivatives are in `public/images/studio/` and `public/images/membership/`.

## Section 05 verification history

- `npm run typecheck` (`tsc --noEmit`): **Passed** (exit 0)
- `npm run lint` (`eslint .`): **Passed** (exit 0, no errors or warnings)
- `npm run build` (`next build`, Next.js 16.5.3 Turbopack): **Passed** (exit 0, static prerendered `/`, `/_not-found`, `/icon.svg`)
- `npx playwright test tests/artists.spec.ts` (dev server, port 3000): **5/5 passed** (`2.0m`)
- `$env:TEST_PRODUCTION="1"; npx playwright test tests/artists.spec.ts tests/services.spec.ts` (production build, port 3100): **9/9 passed** (`2.1m`)
  - All 5 artist tests passed (intro, 4 scenes, transition, reverse & fast scroll, navbar/rapid selection/arrows/keyboard/booking/skip/reload, all 10 responsive viewports, pointer bounds, resize stability, reduced motion, phone swipe/vertical scroll).
  - All 4 service tests passed (curtain, 7 forward/reverse, rapid scroll, nav/preview/focus/dialog/skip/hash, responsive/short/reduced motion, touch swipe/tap/sheet/vertical scroll).
- Visually inspected screenshots via `read_file`: `departure.png`, `transition.png`, `services.png`, `intro.png`, `marco.png`, `leo.png`, `sofia.png`, `noah.png`, `reverse.png`, `selection.png`, `mobile-leo.png`, `mobile-sofia.png`, `mobile-noah.png`, `size-1920x1080.png`, `size-1920x875.png`, `size-1366x768.png`, `size-1280x720.png`, `size-1024x768.png`, `size-768x1024.png`, `size-430x932.png`, `size-390x844.png`, `size-375x812.png`.
- **Not run in this session**: `tests/hero.spec.ts`, `tests/story.spec.ts`, and `tests/makeover.spec.ts`.

## Next Development Phase

**Section 10 — Backend & Admin Dashboard** (connect live booking API, availability persistence, verified studio contact/address details, legal `/privacy` & `/terms` pages, and membership checkout).
