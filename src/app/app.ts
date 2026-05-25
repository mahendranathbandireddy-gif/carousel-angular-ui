import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, computed, signal } from '@angular/core';

type Strategy = 'eager' | 'native-lazy' | 'windowed';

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

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  readonly strategies: { id: Strategy; label: string; note: string }[] = [
    { id: 'eager', label: 'Approach 1: Eager', note: 'Load all slides immediately.' },
    { id: 'native-lazy', label: 'Approach 2: Native loading="lazy"', note: 'Render all; let browser decide.' },
    { id: 'windowed', label: 'Approach 3: Windowed', note: 'Render 3 and preload 2.' }
  ];

  readonly slides = this.buildMockSlides();
  readonly currentIndex = signal(4);
  readonly strategy = signal<Strategy>('windowed');
  readonly autoplay = signal(false);
  readonly isHovered = signal(false);
  readonly isFocused = signal(false);
  readonly isPageVisible = signal(true);

  readonly fetched = signal(new Set<number>());
  readonly loaded = signal(new Set<number>());
  private autoplayTimer?: ReturnType<typeof setInterval>;

  readonly currentSlide = computed(() => this.slides[this.currentIndex()]);
  readonly visibleSlides = computed(() => {
    const idx = this.currentIndex();
    const mode = this.strategy();

    if (mode !== 'windowed') {
      return this.slides;
    }

    const start = Math.max(0, idx - 1);
    const end = Math.min(this.slides.length - 1, idx + 1);
    return this.slides.filter((_, i) => i >= start && i <= end);
  });

  readonly payloadKb = computed(() => this.fetched().size * 350);
  readonly firstPaintMs = computed(() => {
    const mode = this.strategy();
    if (mode === 'eager') {
      return 740;
    }
    if (mode === 'native-lazy') {
      return 470;
    }
    return 356;
  });

  ngOnInit(): void {
    this.seedFetchedForCurrentStrategy();
    this.applyPreloadWindow();
    this.autoplayTimer = setInterval(() => {
      if (!this.autoplay()) {
        return;
      }

      if (this.isHovered() || this.isFocused() || !this.isPageVisible()) {
        return;
      }

      this.next();
    }, 2800);
  }

  ngOnDestroy(): void {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
    }
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    this.isPageVisible.set(document.visibilityState === 'visible');
  }

  onCarouselFocusIn(): void {
    this.isFocused.set(true);
  }

  onCarouselFocusOut(): void {
    this.isFocused.set(false);
  }

  onMouseEnter(): void {
    this.isHovered.set(true);
  }

  onMouseLeave(): void {
    this.isHovered.set(false);
  }

  onImageLoad(slideId: number): void {
    const loaded = new Set(this.loaded());
    loaded.add(slideId);
    this.loaded.set(loaded);
  }

  setStrategy(next: Strategy): void {
    this.strategy.set(next);
    this.fetched.set(new Set<number>());
    this.loaded.set(new Set<number>());
    this.seedFetchedForCurrentStrategy();
    this.applyPreloadWindow();
  }

  goTo(index: number): void {
    this.currentIndex.set(index);
    this.markFetched(index);
    this.applyPreloadWindow();
  }

  prev(): void {
    const next = this.currentIndex() === 0 ? this.slides.length - 1 : this.currentIndex() - 1;
    this.goTo(next);
  }

  next(): void {
    const next = this.currentIndex() === this.slides.length - 1 ? 0 : this.currentIndex() + 1;
    this.goTo(next);
  }

  trackSlide(_: number, slide: Slide): number {
    return slide.id;
  }

  loadingFor(index: number): 'eager' | 'lazy' {
    if (this.strategy() === 'eager') {
      return 'eager';
    }
    return index === this.currentIndex() ? 'eager' : 'lazy';
  }

  fetchPriorityFor(index: number): 'high' | 'low' | 'auto' {
    if (index === this.currentIndex()) {
      return 'high';
    }

    if (this.strategy() === 'windowed' && Math.abs(index - this.currentIndex()) <= 2) {
      return 'low';
    }

    return 'auto';
  }

  isSlideVisible(index: number): boolean {
    if (this.strategy() !== 'windowed') {
      return true;
    }

    return Math.abs(index - this.currentIndex()) <= 1;
  }

  private seedFetchedForCurrentStrategy(): void {
    if (this.strategy() === 'eager' || this.strategy() === 'native-lazy') {
      this.slides.forEach((slide, index) => {
        this.markFetched(index);
        this.preloadImage(slide.jpg);
      });
      return;
    }

    this.markFetched(this.currentIndex());
  }

  private applyPreloadWindow(): void {
    if (this.strategy() !== 'windowed') {
      return;
    }

    const idx = this.currentIndex();
    const preloadIndexes = [idx - 2, idx - 1, idx + 1, idx + 2].filter(
      (x) => x >= 0 && x < this.slides.length
    );

    preloadIndexes.forEach((i) => {
      this.markFetched(i);
      this.preloadImage(this.slides[i].jpg);
    });
  }

  private markFetched(index: number): void {
    const next = new Set(this.fetched());
    next.add(this.slides[index].id);
    this.fetched.set(next);
  }

  private preloadImage(src: string): void {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }

  private buildMockSlides(): Slide[] {
    return Array.from({ length: 12 }, (_, i) => {
      const id = i + 1;
      const base = `https://picsum.photos/id/${20 + id}`;
      return {
        id,
        title: `Slide ${id}`,
        alt: `Showcase image ${id} for carousel strategy demo`,
        kb: 350,
        avif: `${base}/1200/680?format=avif`,
        webp: `${base}/1200/680?format=webp`,
        jpg: `${base}/1200/680.jpg`,
        srcset: `${base}/640/360.jpg 640w, ${base}/960/540.jpg 960w, ${base}/1200/680.jpg 1200w`
      };
    });
  }
}
