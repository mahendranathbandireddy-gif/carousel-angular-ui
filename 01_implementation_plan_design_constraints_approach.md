# Implementation, Plan, Design Constraints, Design Approach

## Implementation Scope
Build an accessible, performant image carousel with:
- Prev/next controls
- Keyboard support (left/right)
- Pagination dots
- Optional autoplay with safe pause behavior
- Three loading strategies: eager, native lazy, windowed

## Plan
1. Define mock slide model with responsive image sources.
2. Build carousel state machine (`currentIndex`, `strategy`, `autoplay`).
3. Implement navigation events (button, keyboard, dot click).
4. Add loading strategy logic and payload counters.
5. Add accessibility semantics and focus management.
6. Add mobile fallback via CSS `scroll-snap`.
7. Validate UX, performance behavior, and edge states.

## Design Constraints
- First slide must render quickly (LCP-sensitive).
- Do not fetch all assets by default for large slide sets.
- Must remain usable on touch, keyboard, and assistive technologies.
- Autoplay must pause on hover, focus, and tab hidden.
- Avoid layout-thrashing animations (`width/left`).

## Design Approach
- Use windowed rendering as default:
  - Render: previous/current/next.
  - Preload: `current - 2` and `current + 2`.
  - Defer: all others.
- Current slide image:
  - `loading="eager"`, `fetchpriority="high"`, `decoding="async"`.
- Adjacent/preloaded slides:
  - lower priority fetch and lazy decode.
- Use `<picture>` + `srcset/sizes` to avoid oversized downloads.
- Keep motion compositor-friendly via `transform` transitions.
