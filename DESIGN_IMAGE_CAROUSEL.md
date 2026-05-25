# Design an Image Carousel

## Why this matters
Most users never move past slide 1, yet many implementations still send every large hero image to every device. The goal is to preserve instant first-slide paint while avoiding unnecessary payload.

Core principle:

`Render three. Preload two. Lazy the rest.`

## What we are building
A horizontally paged image carousel with:

- Previous/next controls
- Keyboard navigation (`ArrowLeft`, `ArrowRight`)
- Pagination dots
- Optional autoplay
- Screen-reader contract: `role="region"` + `aria-roledescription="carousel"`

Performance requirements:

- Current slide renders instantly
- Adjacent slides are preloaded
- Distant slides are deferred

## Product tradeoffs to decide up front

### Carousel type
- Hero carousel: few slides, strong brand/story focus
- Gallery carousel: many assets, browsing-oriented
- Instagram-style feed: usually touch-heavy and fast-swipe behavior
- Lightbox carousel: larger media and modal interactions

### Image count and asset size
- 3 branded hero images and 300 product photos need different architecture.
- Higher slide counts magnify costs of eager loading.

### Autoplay
- Autoplay and `aria-live` announcements often conflict and can be noisy.
- Pause autoplay on hover, focus, and hidden tabs (`visibilitychange`).

### Infinite loop
- True loop often uses cloned slides and transform math.
- Hard pagination simplifies keyboard and assistive models.

### Mobile vs desktop
- Mobile often benefits from native CSS `scroll-snap-type` behavior.
- JS-heavy drag logic may underperform native scrolling on touch.

### LCP priority
- If first slide is your LCP element, set `fetchpriority="high"`.

## The three loading strategies

### Approach 1: Eager (load all)
Pros:
- Very simple implementation
- No transition stutter once loaded

Cons:
- Pays for slides most users never see
- Hurts LCP and mobile data cost

Best fit:
- 2 to 3 image hero where every slide is equally important

### Approach 2: Native `loading="lazy"`
Pros:
- Minimal custom JS
- Browser decides lazy threshold heuristics

Cons:
- Horizontal off-screen siblings may still fetch quickly
- Can flicker on very fast swipes

Best fit:
- Long vertical galleries more than carousels

### Approach 3: Windowed render (recommended)
Pros:
- Payload stays bounded even as slide count grows
- Smooth transitions with predictable memory footprint
- Easy to prioritize current slide

Cons:
- Requires window calculations and state handling
- Requires careful ARIA handling for hidden/deferred slides

Best fit:
- Most production carousels with more than 3 slides

## Comparison of all 3 approaches

| Dimension | Approach 1: Eager | Approach 2: Native Lazy | Approach 3: Windowed |
| --- | --- | --- | --- |
| Initial payload | Highest | Medium to high (browser-dependent) | Lowest and bounded |
| LCP impact | Usually worst | Better than eager, still inconsistent | Best and most controllable |
| Implementation effort | Lowest | Low | Medium |
| Swipe smoothness | Smooth after heavy upfront load | Can flicker on fast swipes | Smooth with predictable preloading |
| Scalability (many slides) | Poor | Fair | Excellent |
| Accessibility complexity | Low | Low | Medium (hidden/deferred semantics) |
| Best use case | 2-3 critical hero slides | Vertical/off-screen content | Most real production carousels |

## Preferred implementation pattern

1. Render `prev`, `current`, `next` slides.
2. Preload edge neighbors (`current - 2`, `current + 2`).
3. Keep all other slides deferred.
4. Use `transform`/`opacity` for transitions, avoid `left`/`width` animation.
5. Use responsive media:
- `<picture>` with AVIF -> WebP -> JPEG fallback
- `srcset` + `sizes` so smaller devices avoid large assets
6. Set priorities:
- Current slide: `loading="eager"` + `fetchpriority="high"`
- Prefetched neighbors: `fetchpriority="low"`
- Others: `loading="lazy"`
7. Respect motion and input modality:
- `prefers-reduced-motion`
- CSS `scroll-snap-type: x mandatory` fallback for touch

## Accessibility contract checklist

1. Carousel wrapper exposes `role="region"` and `aria-roledescription="carousel"`.
2. Provide concise, meaningful `aria-label` for the region.
3. Previous and next controls have explicit labels.
4. Dots are keyboard reachable and indicate current slide.
5. Keyboard arrows navigate slides after focus enters carousel.
6. Autoplay can be paused and auto-pauses on hover/focus/hidden tab.
7. Hidden/deferred slides are not announced as active content.

## The hidden gem: `fetchpriority`
`fetchpriority="high"` on the current slide is a high-impact one-line improvement. It helps the browser prioritize the current hero image earlier in page load. Pair with:

- `decoding="async"`
- Lightweight placeholder (LQIP)
- Responsive `srcset`/`sizes`

## 30-second architecture sketch

```ts
// Render three, preload two, lazy the rest.
function visibleSlice(index: number, total: number, window = 1) {
  return {
    start: Math.max(0, index - window),
    end: Math.min(total - 1, index + window)
  };
}

const { start, end } = visibleSlice(current, slides.length);

return slides.map((s, i) =>
  i >= start && i <= end
    ? `<picture>
        <source srcset="${s.avif}" type="image/avif">
        <source srcset="${s.webp}" type="image/webp">
        <img src="${s.jpg}"
             srcset="${s.set}"
             sizes="(max-width: 640px) 100vw, 60vw"
             alt="${s.alt}"
             loading="${i === current ? 'eager' : 'lazy'}"
             fetchpriority="${i === current ? 'high' : 'low'}"
             decoding="async">
      </picture>`
    : ''
);
```

## Concepts used

- Windowed rendering
- `fetchpriority`
- `srcset` and `sizes`
- AVIF/WebP fallback chain
- `loading="lazy"`
- `decoding="async"`
- `scroll-snap-type`
- `aria-roledescription`
- Reduced motion support

## One-liner to remember

`Render three. Preload two. Lazy the rest.`
