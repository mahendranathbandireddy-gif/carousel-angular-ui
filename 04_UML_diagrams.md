# UML Diagrams

## Use Case Diagram (Mermaid)
```mermaid
flowchart LR
  U[User] --> N[Navigate Slides]
  U --> K[Use Keyboard Arrows]
  U --> D[Select Dot]
  U --> A[Toggle Autoplay]
  U --> S[Switch Loading Strategy]

  N --> C[Carousel]
  K --> C
  D --> C
  A --> C
  S --> C
```

## Class Diagram (Mermaid)
```mermaid
classDiagram
  class Slide {
    +number id
    +string title
    +string alt
    +number kb
    +string avif
    +string webp
    +string jpg
    +string srcset
  }

  class CarouselState {
    +number currentIndex
    +Strategy strategy
    +boolean autoplay
    +Set~number~ fetched
    +Set~number~ loaded
  }

  class CarouselComponent {
    +setStrategy(strategy)
    +goTo(index)
    +next()
    +prev()
    +loadingFor(index)
    +fetchPriorityFor(index)
    +isSlideVisible(index)
    -applyPreloadWindow()
  }

  CarouselComponent --> CarouselState
  CarouselComponent --> Slide
```

## Sequence Diagram (Mermaid)
```mermaid
sequenceDiagram
  participant User
  participant UI as Carousel UI
  participant Logic as Strategy Logic
  participant Browser as Browser Fetcher

  User->>UI: Click Next
  UI->>Logic: goTo(newIndex)
  Logic->>Logic: compute visible/preload window
  Logic->>Browser: request current slide (high)
  Logic->>Browser: preload neighbors (low)
  Browser-->>UI: image loaded events
  UI-->>User: updated slide + counters
```

## State Diagram (Mermaid)
```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Navigating: next/prev/goTo
  Navigating --> Preloading: windowed strategy
  Preloading --> Idle: loaded

  Idle --> AutoplayRunning: autoplay on
  AutoplayRunning --> Idle: hover/focus/tab hidden
  AutoplayRunning --> Navigating: timer tick
```
