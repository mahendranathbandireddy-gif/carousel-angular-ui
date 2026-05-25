# Compatible Data Structures and Suitable Design Patterns

## Data Structures

## Slide Model
```ts
interface Slide {
  id: number;
  title: string;
  alt: string;
  kb: number;
  avif: string;
  webp: string;
  jpg: string;
  srcset: string;
}
```

## State Model
- `currentIndex: number`
- `strategy: 'eager' | 'native-lazy' | 'windowed'`
- `autoplay: boolean`
- `fetched: Set<number>` to prevent duplicate accounting
- `loaded: Set<number>` for load completion tracking

## Why these are suitable
- `Array<Slide>` gives O(1) index access for paging.
- `Set<number>` gives O(1) membership checks for fetched/loaded counters.
- Simple primitive state makes rendering deterministic and testable.

## Design Patterns

## 1. Strategy Pattern
Encapsulate loading behavior:
- Eager strategy
- Native lazy strategy
- Windowed strategy

Allows switching behavior without changing carousel navigation logic.

## 2. State Pattern (lightweight)
Carousel behavior depends on internal state (`currentIndex`, autoplay/focus/visibility).

## 3. Observer/Reactive Pattern
UI reacts to state changes (Angular signals/computed values).

## 4. Command Pattern (optional for scaling)
Navigation actions (`next`, `prev`, `goTo`) can be modeled as commands to support analytics, undo, or replay.
