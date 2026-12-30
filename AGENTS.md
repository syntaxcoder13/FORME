<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## FORME® Project Continuity Instructions

Always preserve existing completed sections and read `FORME_MASTER_PLAN.md` and `FORME_PROGRESS.md` before making changes.

### Coding Conventions
- Keep section copy and configuration typed and centralized in `src/lib/<section>/`.
- Keep section styles scoped in `src/app/<section>.css` and imported via `src/app/layout.tsx`.
- Prefer `next/font/local` and existing Fontsource packages; do not introduce remote font requests or unrelated font families.
- Use `clamp()` and semantic CSS custom properties for responsive typography and spacing.
- Maintain strict TypeScript (`npm run typecheck`), ESLint (`npm run lint`), and clean `next build`.
- Avoid React state updates on every scroll frame; push scrubbed transforms directly via GSAP or renderer modules.

### Animation Architecture Rules
- Reuse the single `Lenis` + `ScrollTrigger` infrastructure in `src/components/providers/SmoothScrollProvider.tsx`. Never instantiate a second Lenis instance.
- Never nest `ScrollTrigger` pins inside each other. New pinned chapters must be siblings of existing pins with `anticipatePin: 1`, `invalidateOnRefresh: true`, and appropriate `refreshPriority`.
- Keep scroll transforms, transition transforms, and pointer parallax (`gsap.quickTo`) on separate wrapper elements.
- Every scroll-driven sequence must be fully reversible on upward scroll and respect `prefers-reduced-motion: reduce` (disable pinning and heavy motion).
- Always keep an opaque background behind departing pinned sections so earlier chapters never ghost through.

### Asset Usage Rules
- Preserve all supplied original PNG artwork inside `public/images/`. Do not replace, distort, or remove alpha transparency from supplied character or product art.
- Match `<Image>` usage to existing unoptimized WebP-with-PNG-fallback patterns when loading pre-sized local artwork.
- For oversized Anton SVG text, use measured native glyph advance widths from `public/fonts/Anton.ttf` (`displayMetrics`) and `preserveAspectRatio="xMidYMax meet"` so shorter words are never horizontally stretched.

### Design Consistency Requirements
- Warm ivory `#FFF6E9`, ink `#080706` / `#17120E`, burnt orange `#FF490B` / `#E94713`, plus artist-specific pastel palettes for Section 05.
- Zero glassmorphism, generic carousels, invented ratings/awards/availability, or fake booking confirmations.
- Unbuilt booking triggers must expose accessible pending states (`Online booking coming soon`) and reusable callbacks (`onBook`).

### Development & Verification Workflow
1. Run `npm run typecheck` and `npm run lint`.
2. Run `npm run build` for production verification.
3. Run Playwright tests (`npx playwright test tests/artists.spec.ts` or full `npm test`) and visually inspect captured screenshots under `screenshots/`.
4. Use `$env:TEST_PRODUCTION="1"` before `npm test` in PowerShell to verify against a production build on port `3100`.
5. Update `FORME_PROGRESS.md` after completing or modifying any section.
