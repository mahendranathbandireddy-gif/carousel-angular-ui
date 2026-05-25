# System Design Concepts (HLD / LLD)

## HLD (High-Level Design)

## Modules
1. Presentation Layer
- Carousel shell, controls, dots, strategy selector

2. Interaction Layer
- Navigation handlers
- Keyboard input
- Autoplay scheduling and pause policy

3. Loading Strategy Layer
- Eager
- Native lazy
- Windowed render/preload logic

4. Media Delivery Layer
- `<picture>` fallback chain (AVIF/WebP/JPEG)
- `srcset/sizes`
- `fetchpriority` hints

5. Accessibility Layer
- ARIA semantics
- Focus/keyboard model
- Reduced-motion compatibility

## LLD (Low-Level Design)

## Core Methods
- `setStrategy(strategy)`
- `goTo(index)`
- `next()` / `prev()`
- `loadingFor(index)`
- `fetchPriorityFor(index)`
- `isSlideVisible(index)`
- `applyPreloadWindow()`

## Preload Window Logic
For current index `i`:
- Visible range: `[i - 1, i + 1]`
- Preload edge range: `[i - 2, i + 2]`
- Clamp to bounds

## Runtime Flow
1. User navigates to slide.
2. Index updates.
3. Visibility window recalculates.
4. Edge slides are preloaded.
5. Counters/stats update.
6. UI rerenders minimal affected nodes.

## Non-Functional Goals
- Performance: bounded payload growth
- Accessibility: screen-reader and keyboard-safe
- Maintainability: strategy-specific logic isolated
- Responsiveness: mobile-friendly with scroll-snap fallback
