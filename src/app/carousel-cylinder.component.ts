import { Component, signal, computed, inject, ViewChild, HostListener, ChangeDetectionStrategy, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from './services/cart.service';
import { CatalogItem, CatalogCategory } from './models/catalog';
import { PanelId } from './models/panel';
import { CatalogService } from './services/catalog.service';
import { ProductModalComponent } from './components/product-modal.component';
import { CheckoutDrawerComponent } from './components/checkout-drawer.component';
import { LocationsSectionComponent } from './components/locations-section.component';
import { TermsSectionComponent } from './components/terms-section.component';
import { HistorySectionComponent } from './components/history-section.component';
import { HeroSectionComponent } from './components/hero-section.component';
import { photoSrcset, photoPreview, logoSrcset } from './shared/photo';
import { SectorSwitcherComponent } from './components/sector-switcher.component';
import { Carousel3dComponent, DisplayCard } from './components/carousel-3d.component';
import { PwaUpdateService } from './services/pwa-update.service';
import { IconComponent } from './shared/icon.component';
import { SiteService } from './services/site.service';
import type { SiteLocation } from '../site/site.types';

/**
 * Presentation order for the category carousel.
 *
 * Only the order of the cards changes; the catalog data, item ids and saved
 * carts stay untouched. Categories not listed here keep their original order
 * after these five, so a preset with different names still renders normally.
 */
const CATEGORY_DISPLAY_ORDER = [
  'Desayunos y aperitivos',
  'Comida rápida',
  'Platos típicos',
  'Batidos y zumos',
  'Café y refrescos',
] as const;

/** Category that must face the visitor every time the catalog opens. */
const FOCUS_CATEGORY = 'Platos típicos';

@Component({
  selector: 'app-carousel-cylinder',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, ProductModalComponent, CheckoutDrawerComponent, LocationsSectionComponent, TermsSectionComponent, HistorySectionComponent, HeroSectionComponent, Carousel3dComponent, SectorSwitcherComponent],
  template: `
    <div class="w-full h-[100dvh] text-[var(--text-sec)] font-sans overflow-hidden relative">

      <!-- The restaurant photo is the clear, unfiltered canvas behind the UI. -->
      <div class="fixed inset-0 w-full h-full z-0 pointer-events-none bg-[var(--bg-main)]">
        @if (heroPhoto(); as photo) {
          <img [src]="photo"
               [attr.srcset]="srcset(photo)"
               sizes="100vw"
               alt=""
               aria-hidden="true"
               fetchpriority="high"
               decoding="async"
               class="absolute inset-0 w-full h-full object-cover object-center" />
        } @else {
          <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(#ffffff 1px, transparent 1px); background-size: 20px 20px;"></div>
          <div class="absolute inset-0 bg-gradient-to-b from-[var(--bg-main)]/80 via-transparent to-[var(--bg-main)]/90"></div>
        }
      </div>

      <!-- HERO SECTION -->
      <app-hero-section
        [appMode]="appMode()"
        (heroTouchStart)="onHeroTouchStart($event)"
        (heroTouchEnd)="onHeroTouchEnd($event)"
        (enterCatalog)="enterCatalog()">
      </app-hero-section>

      <!-- CATALOG SECTION: full screen, no header and no page scroll. -->
      <section class="absolute inset-0 w-full h-[100dvh] z-[40] transition-opacity duration-500 flex flex-col overflow-hidden"
               [class.opacity-0]="appMode() !== 'catalog'"
               [class.pointer-events-none]="appMode() !== 'catalog'"
               [attr.inert]="appMode() !== 'catalog' ? '' : null"
               [attr.aria-hidden]="appMode() !== 'catalog' ? 'true' : null">

        <!-- The view fills the screen; only the items list scrolls, vertically. -->
        <div class="relative flex-1 min-h-0 w-full z-10">

          <!-- CATEGORIES: the 3D carousel is the whole screen. -->
          <div [class.hidden]="viewState() !== 'categories'"
               class="absolute inset-0 w-full flex flex-col items-center justify-center">
            @if (activeCategory(); as category) {
              <h1 class="sr-only">{{ category.name }}</h1>
            }
            <div class="w-full h-full flex items-center justify-center pt-safe">
              @defer (on viewport) {
                <app-carousel-3d
                  #carousel3d
                  [cards]="categoryCards()"
                  [viewState]="viewState()"
                  [isTransitioning]="isTransitioning()"
                  [initialIndex]="initialCategoryIndex()"
                  (cardSelected)="onCardSelect($event)"
                  (dragged)="onCarouselDrag()">
                </app-carousel-3d>
              } @placeholder {
                <div class="w-full h-[400px] flex items-center justify-center">
                  <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--text-dim)]"></div>
                </div>
              }
            </div>
          </div>

          <!-- ITEMS: one continuous list. Vertical scroll while reading, no pager. -->
          <div [class.hidden]="viewState() !== 'items'"
               class="absolute inset-0 w-full transition-opacity duration-300"
               [class.opacity-0]="isTransitioning()">

            <div #itemsScroller
                 class="h-full w-full overflow-y-auto overscroll-contain touch-pan-y scroll-smooth px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6">

              <!-- Announced to screen readers; the chosen card already shows the title. -->
              @if (activeCategory(); as category) {
                <h1 class="sr-only">{{ category.name }}</h1>
              }

              <!-- 2 cards per row on phones, 4 from tablet up. A wrapping row
                   instead of a grid so the last, incomplete row stays centered. -->
              <div class="flex flex-wrap justify-center gap-2 w-full max-w-5xl mx-auto">
                @for (item of itemCards(); track item.id) {
                  <div class="relative min-h-[144px] md:min-h-[168px] bg-transparent border border-white/35 rounded-xl p-2 flex flex-col items-center justify-center cursor-pointer hover:bg-black/10 transition-colors active:scale-[0.99] min-w-0 grow-0 shrink-0 basis-[calc(50%_-_0.25rem)] md:basis-[calc(25%_-_0.375rem)] font-card overflow-hidden"
                       role="button"
                       tabindex="0"
                       [attr.data-catalog-item]="item.id"
                       [attr.aria-label]="'Abrir ' + item.title"
                       (click)="onCardSelect(item)"
                       (keydown.enter)="onCardSelect(item)">
                    @if (srcset(item.image)) {
                      <div class="w-full aspect-[4/3] bg-transparent rounded-lg mb-1.5 overflow-hidden relative border border-white/20">
                        <img [src]="item.image"
                             [attr.srcset]="srcset(item.image)"
                             sizes="(min-width: 768px) 25vw, 46vw"
                             [alt]="item.title"
                             loading="lazy"
                             decoding="async"
                             draggable="false"
                             [style.opacity]="isItemLoaded(item.id) ? 1 : 0"
                             (load)="markItemLoaded(item.id)"
                             (error)="markItemLoaded(item.id)"
                             class="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out"
                             fetchpriority="low">
                      </div>
                    } @else {
                      <mat-icon class="relative z-10 mb-1 text-4xl !w-9 !h-9 text-white/80 drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]">
                        {{ activeCategory()?.icon }}
                      </mat-icon>
                    }
                    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/75 via-black/25 to-transparent"></div>
                    <span class="relative text-sm font-card text-center text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] line-clamp-2 leading-tight w-full">{{ item.title }}</span>
                    <span class="relative text-[10px] text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] mt-1">{{ item.price }}</span>
                  </div>
                }
              </div>
            </div>
          </div>

        </div>

        <!-- BOTTOM BAR: the same back control in categories and items. The menu
             poster and the information sheet live here instead of taking height
             away from the carousel. -->
        <div class="flex-none w-full z-[120] px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div class="w-full max-w-md mx-auto grid grid-cols-3 items-center gap-2">

            <!-- The logo replaces the old "Más" pill: same information sheet,
                 now as the brand mark in the thumb corner. -->
            <button (click)="showMore.set(true)"
                    class="col-start-1 justify-self-start inline-flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/35 bg-black/30 p-1.5 text-white shadow-md backdrop-blur-sm active:scale-95 transition-all"
                    aria-label="Abrir más información">
              <img [src]="site.heroImage()"
                   [attr.srcset]="logoSet()"
                   sizes="52px"
                   alt=""
                   aria-hidden="true"
                   class="h-full w-full object-contain" />
            </button>

            @if (menuPhoto(); as photo) {
              <button (click)="showMenu.set(true)"
                      class="col-start-2 justify-self-center inline-flex items-center gap-2 h-11 rounded-full border border-white/35 bg-black/40 backdrop-blur-sm pl-1.5 pr-3 text-white shadow-md active:scale-95 transition-all"
                      aria-label="Abrir el menú del día">
                <img [src]="photo"
                     [attr.srcset]="srcset(photo)"
                     sizes="30px"
                     alt=""
                     aria-hidden="true"
                     class="h-[30px] w-[30px] rounded-full object-cover border border-white/40" />
                <span class="text-[11px] font-card whitespace-nowrap">Menú del día</span>
              </button>
            } @else {
              <span aria-hidden="true"></span>
            }

            <button (click)="onBack()"
                    class="col-start-3 justify-self-end inline-flex items-center gap-1.5 h-11 rounded-full border border-white/35 bg-black/30 backdrop-blur-sm px-4 text-xs font-card text-white shadow-md active:scale-95 transition-all"
                    [attr.aria-label]="viewState() === 'items' ? 'Volver a las categorías' : 'Volver a la portada'">
              <mat-icon class="!text-[18px] !w-4 !h-4">arrow_back</mat-icon>
              <span>Volver</span>
            </button>
          </div>
        </div>

        <!-- Information panels. Rendered only while one is open: the directory
             and the legal tile no longer sit in the scroll flow. -->
        @if (site.features().about && activeBox() === 'about') {
          <app-history-section
            [activeBox]="activeBox()"
            (setActiveBox)="activeBox.set($event)">
          </app-history-section>
        }

        @if (showTermsSection()) {
          <app-terms-section
            [activeBox]="activeBox()"
            (setActiveBox)="activeBox.set($event)">
          </app-terms-section>
        }

        @if (showLocationsSection()) {
          <app-locations-section
            [activeBox]="activeBox()"
            (setActiveBox)="activeBox.set($event)">
          </app-locations-section>
        }

        <!-- Daily menu poster -->
        @if (showMenu() && menuPhoto(); as photo) {
          <div class="fixed inset-0 z-[4000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
               role="dialog"
               aria-modal="true"
               [attr.aria-label]="site.content().promo.label">
            <button type="button"
                    (click)="showMenu.set(false)"
                    class="absolute inset-0 w-full h-full cursor-default"
                    aria-label="Cerrar el menú del día"></button>
            <button (click)="showMenu.set(false)"
                    aria-label="Cerrar el menú del día"
                    class="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 border border-white/30 flex items-center justify-center text-white hover:bg-black/70 transition-colors">
              <mat-icon>close</mat-icon>
            </button>
            <img [src]="photo"
                 [attr.srcset]="srcset(photo)"
                 sizes="(min-width: 768px) 42rem, 92vw"
                 [alt]="site.content().promo.label + ' de Donde Adri'"
                 class="relative max-h-[88dvh] w-auto max-w-full object-contain rounded-2xl shadow-2xl" />
          </div>
        }

        <!-- "Más" sheet: local, about and legal in one place. -->
        @if (showMore()) {
          <div class="fixed inset-0 z-[3500] flex flex-col justify-end">
            <button type="button"
                    (click)="showMore.set(false)"
                    class="absolute inset-0 w-full h-full bg-black/60 backdrop-blur-sm"
                    aria-label="Cerrar el panel Más"></button>

            <div class="relative w-full max-w-md mx-auto bg-black/85 backdrop-blur-xl border-t border-white/20 rounded-t-3xl px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white shadow-2xl animate-slide-up">
              <div class="flex items-center justify-between mb-4">
                <h2 class="font-montserrat text-lg">Más</h2>
                <button (click)="showMore.set(false)"
                        aria-label="Cerrar Más"
                        class="w-9 h-9 rounded-full border border-white/25 bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
                  <mat-icon class="!text-[20px]">close</mat-icon>
                </button>
              </div>

              @if (primaryLocation(); as location) {
                <div class="rounded-2xl border border-white/20 bg-white/5 p-4 mb-3">
                  <div class="flex items-start gap-3">
                    <mat-icon class="text-white/80">location_on</mat-icon>
                    <div class="min-w-0">
                      <p class="text-sm font-semibold">{{ location.name }}</p>
                      <p class="text-xs text-white/80 leading-snug">{{ location.address }} · {{ location.area }}</p>
                      <p class="text-[11px] text-white/65 mt-1">{{ location.hours }}</p>
                    </div>
                  </div>
                  <div class="flex gap-2 mt-3">
                    <button (click)="openMorePanel(location.id)"
                            class="flex-1 rounded-full border border-white/30 bg-black/20 px-3 py-2 text-xs text-white hover:bg-black/35 transition-colors">
                      Horario y contacto
                    </button>
                    <a [href]="mapsHref(location)" target="_blank" rel="noopener noreferrer"
                       class="flex-1 rounded-full bg-[var(--color-accent)] px-3 py-2 text-center text-xs text-[var(--color-on-accent)] hover:brightness-110 transition-all">
                      Cómo llegar
                    </a>
                  </div>
                </div>
              }

              <button (click)="openMorePanel('about')"
                      class="w-full flex items-center gap-3 rounded-2xl border border-white/20 bg-white/5 px-4 py-3 mb-2 text-left text-sm hover:bg-white/10 transition-colors">
                <mat-icon class="text-white/80">storefront</mat-icon>
                <span class="flex-1">Sobre nosotros</span>
                <mat-icon class="text-white/50">chevron_right</mat-icon>
              </button>

              <button (click)="openMorePanel('terms')"
                      class="w-full flex items-center gap-3 rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-left text-sm hover:bg-white/10 transition-colors">
                <mat-icon class="text-white/80">description</mat-icon>
                <span class="flex-1">{{ site.content().terms.title }}</span>
                <mat-icon class="text-white/50">chevron_right</mat-icon>
              </button>
            </div>
          </div>
        }

        <!-- Product Detail Modal -->
        @defer (when isProductModalOpen()) {
          @if (isProductModalOpen() && selectedProduct()) {
            <app-product-modal
              [product]="selectedProduct()"
              (closeModal)="closeProductModal()"
              (addedToCart)="onAddedToCart()">
            </app-product-modal>
          }
        }

        <!-- Toast Notification -->
        @if (showToast()) {
          <div class="absolute top-12 left-1/2 -translate-x-1/2 z-[2000] bg-[var(--border-main)] text-[var(--text-main)] px-6 py-3 rounded-full font-medium shadow-lg flex items-center gap-3 animate-fade-in pointer-events-none"
               role="status" aria-live="polite">
            <mat-icon>check_circle</mat-icon>
            <span>Añadido al carrito</span>
          </div>
        }

        <!-- Cart indicator, above the bottom bar -->
        <div class="absolute bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-[500] flex flex-col gap-4">
          @if (site.features().cart && cartService.totalItems() > 0 && !showMore() && !showMenu() && (activeBox() === null || activeBox() === 'catalog')) {
            <button (click)="showCheckout.set(true)"
                    aria-label="Abrir carrito"
                    class="relative w-12 h-12 rounded-full bg-black/30 border border-white/35 flex items-center justify-center text-white hover:bg-black/45 transition-all shadow-lg pointer-events-auto group">
              <mat-icon class="text-[var(--text-muted)] group-hover:scale-110 transition-transform">shopping_cart</mat-icon>
              <span class="absolute -top-1.5 -right-1.5 bg-[var(--color-accent)] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-white/60">
                {{ cartService.totalItems() }}
              </span>
            </button>
          }
        </div>

        <!-- Checkout Overlay (System Log) -->
        @defer (when showCheckout() && site.features().checkout) {
          @if (showCheckout() && site.features().checkout) {
            <app-checkout-drawer (closeModal)="closeCheckout()"></app-checkout-drawer>
          }
        }

        <!-- Service worker update prompt (only when a new build is waiting) -->
        @if (pwaUpdateService.updateReady()) {
          <div class="absolute top-12 left-1/2 -translate-x-1/2 z-[2100] bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-main)] pl-4 pr-2 py-2 rounded-full shadow-xl flex items-center gap-3 animate-fade-in pointer-events-auto">
            <mat-icon class="text-[18px] !w-5 !h-5 text-[var(--color-accent)]">system_update</mat-icon>
            <span class="text-xs font-medium">Nueva versión disponible</span>
            <button (click)="pwaUpdateService.applyUpdate()"
                    [disabled]="pwaUpdateService.applying()"
                    class="px-4 py-1.5 rounded-full bg-[var(--text-main)] text-[var(--bg-main)] text-xs font-bold disabled:opacity-50">
              Recargar
            </button>
          </div>
        }

        <!-- Demo-only sector switcher. Hidden while a panel or overlay is open so
             it never covers the panel's own content. -->
        @if (site.demoMode && activeBox() === null && !showCheckout() && !isProductModalOpen()) {
          <app-sector-switcher (presetChanged)="onPresetChanged()"></app-sector-switcher>
        }

      </section> <!-- Closes catalog section -->
    </div> <!-- Closes main container -->
  `
})
export class CarouselCylinderComponent {
  @ViewChild('carousel3d') carousel3d!: Carousel3dComponent;
  @ViewChild('itemsScroller') itemsScroller?: ElementRef<HTMLElement>;

  catalogService = inject(CatalogService);
  pwaUpdateService = inject(PwaUpdateService);
  readonly site = inject(SiteService);

  heroTouchStartY = 0;
  onHeroTouchStart(e: TouchEvent) {
    this.heroTouchStartY = e.touches[0].clientY;
  }
  onHeroTouchEnd(e: TouchEvent) {
    const touchEndY = e.changedTouches[0].clientY;
    if (this.heroTouchStartY - touchEndY > 50) { // Swiped up
      this.enterCatalog();
    }
  }

  appMode = signal<'intro' | 'catalog'>('intro');
  activeBox = signal<PanelId>(null);

  /** Photograph used as the app-wide background (falls back to no photo). */
  readonly heroPhoto = computed(() => this.site.content().hero.background ?? null);
  /** Daily menu poster, opened as an overlay above the shell. */
  readonly menuPhoto = computed(() => this.site.content().promo.image ?? null);
  /** First store, summarised inside the "Más" sheet. */
  readonly primaryLocation = computed(() => this.site.content().locations[0] ?? null);

  /** Responsive variants for the generated photographs. */
  readonly srcset = photoSrcset;
  /** Small variants of the official logo for the bottom-corner badge. */
  readonly logoSet = computed(() => logoSrcset(this.site.heroImage()));

  enterCatalog() {
    this.carouselToFocusCategory();
    this.appMode.set('catalog');
  }

  viewState = signal<'categories' | 'items'>('categories');
  activeCategory = signal<CatalogCategory | null>(null);

  cartService = inject(CartService);

  isTransitioning = signal(false);
  /** Carousel position to restore when coming back from a category. */
  categoryProgress = signal(0);

  /** Item photos that have decoded; keeps the grid from flashing empty. */
  private loadedItems = signal<Set<string>>(new Set());

  isItemLoaded(id: string): boolean {
    return this.loadedItems().has(id);
  }

  markItemLoaded(id: string): void {
    if (this.loadedItems().has(id)) return;
    const next = new Set(this.loadedItems());
    next.add(id);
    this.loadedItems.set(next);
  }

  // Order Flow State
  showCheckout = signal(false);
  showMenu = signal(false);
  showMore = signal(false);
  isProductModalOpen = signal(false);
  selectedProduct = signal<CatalogItem | null>(null);
  showToast = signal(false);

  /**
   * Categories in reading order. The sort is stable and only touches the
   * presentation, so item ids and the saved cart stay valid.
   */
  categoryCards = computed<DisplayCard[]>(() => {
    const categories = this.catalogService.categories();
    const rank = (name: string): number => {
      const index = CATEGORY_DISPLAY_ORDER.indexOf(name as (typeof CATEGORY_DISPLAY_ORDER)[number]);
      return index === -1 ? CATEGORY_DISPLAY_ORDER.length : index;
    };

    const ordered = categories
      .map((category, index) => ({ category, index }))
      .sort((a, b) => rank(a.category.name) - rank(b.category.name) || a.index - b.index)
      .map(({ category }) => category);

    return ordered.map((category) => ({
      id: category.id,
      title: category.name,
      subtitle: category.subtitle,
      meta: category.items.length === 1 ? '1 especialidad' : `${category.items.length} variantes`,
      icon: category.icon,
      image: category.image,
      originalData: category,
    }));
  });

  /** Card index that must be facing the visitor when the catalog opens. */
  readonly initialCategoryIndex = computed(() => {
    const index = this.categoryCards().findIndex((card) => card.title === FOCUS_CATEGORY);
    return index < 0 ? 0 : index;
  });

  itemCards = computed<DisplayCard[]>(() => {
    const cat = this.activeCategory();
    if (!cat) return [];
    return cat.items.map(item => ({
      id: item.id,
      title: item.name,
      subtitle: item.description,
      price: this.site.features().prices ? this.site.formatPrice(item.price) : undefined,
      image: item.image,
      originalData: item
    }));
  });

  private readonly locationIds = computed(
    () => new Set<PanelId>(this.site.content().locations.map((location) => location.id)),
  );

  /**
   * Store details open only from the "Más" sheet: the directory card no longer
   * occupies space in the catalog itself.
   */
  readonly showLocationsSection = computed(() => {
    if (!this.site.features().locations || this.site.content().locations.length === 0) {
      return false;
    }
    const box = this.activeBox();
    return box !== null && this.locationIds().has(box);
  });

  readonly showTermsSection = computed(
    () => this.site.features().terms && this.activeBox() === 'terms',
  );

  onCarouselDrag() {
    // Removed audio for wireframe
  }

  onCardSelect(card: DisplayCard) {
    if (this.viewState() === 'categories') {
      // Transition to items view. The carousel position is stored by index,
      // so coming back lands on the same category even if the drag animation
      // was still settling.
      this.activeBox.set('catalog');
      this.isTransitioning.set(true);

      const index = this.categoryCards().findIndex((candidate) => candidate.id === card.id);
      if (index >= 0) {
        this.categoryProgress.set(index);
      }

      // Warm the first photos at 480 px before the view swaps. Without this the
      // cards appeared empty for a beat on a cold mobile visit.
      const category = card.originalData as CatalogCategory;
      for (const item of category.items.slice(0, 8)) {
        const preview = photoPreview(item.image);
        if (preview) {
          const image = new Image();
          image.src = preview;
        }
      }

      setTimeout(() => {
        this.activeCategory.set(category);
        this.viewState.set('items');
        this.isTransitioning.set(false);
        this.itemsScroller?.nativeElement.scrollTo({ top: 0 });
      }, 300); // Wait for fade out

    } else {
      // Item selected
      this.selectedProduct.set(card.originalData as CatalogItem);
      this.isProductModalOpen.set(true);
    }
  }

  /** Back control: items → categories, categories → intro poster. */
  onBack() {
    if (this.viewState() === 'items') {
      this.goBack();
      return;
    }
    this.exitToIntro();
  }

  goBack() {
    if (this.isTransitioning() || this.isProductModalOpen()) return;

    this.isTransitioning.set(true);

    setTimeout(() => {
      this.viewState.set('categories');
      this.activeCategory.set(null);
      this.activeBox.set(null);
      if (this.carousel3d) {
        this.carousel3d.setProgress(this.categoryProgress());
      }
      this.isTransitioning.set(false);
    }, 300);
  }

  /** Returns to the logo cover and leaves the carousel ready on Platos típicos. */
  exitToIntro() {
    this.closeProductModal();
    this.showCheckout.set(false);
    this.showMenu.set(false);
    this.showMore.set(false);
    this.activeBox.set(null);
    this.viewState.set('categories');
    this.activeCategory.set(null);
    this.carouselToFocusCategory();
    this.appMode.set('intro');
  }

  /** Centres the carousel on the house's main category. */
  private carouselToFocusCategory(): void {
    const index = this.initialCategoryIndex();
    this.categoryProgress.set(index);
    const carousel = this.carousel3d;
    if (carousel) {
      carousel.setProgress(index);
    } else {
      // The deferred carousel may not exist yet on the very first visit.
      setTimeout(() => this.carousel3d?.setProgress(index), 0);
    }
  }

  /** Maps link for the "Más" sheet, mirroring the locations component. */
  mapsHref(location: SiteLocation): string {
    if (location.mapsUrl) return location.mapsUrl;
    const query = [location.name, location.address, location.area].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  /** Opens a panel from the "Más" sheet, closing the sheet first. */
  openMorePanel(panel: PanelId) {
    this.showMore.set(false);
    this.openPanel(panel);
  }

  // --- View Methods ---

  /** Opens a content panel from an external control or deep link. */
  openPanel(panel: PanelId) {
    this.activeBox.set(panel);
  }

  // --- Preset switching (demo only) ---

  /**
   * Resets the shell after the sector changes: the catalog, prices, currency
   * and enabled features are all different, so keeping a stale cart or an open
   * detail panel would be misleading.
   */
  onPresetChanged() {
    this.isProductModalOpen.set(false);
    this.selectedProduct.set(null);
    this.showCheckout.set(false);
    this.showMenu.set(false);
    this.showMore.set(false);
    this.showToast.set(false);
    this.cartService.clearCart();
    this.activeBox.set(null);
    this.viewState.set('categories');
    this.activeCategory.set(null);
    this.isTransitioning.set(false);
    this.carouselToFocusCategory();
  }

  // --- Accessibility ---

  /**
   * Closes whichever overlay is currently topmost when the user presses
   * Escape, so every modal/drawer/sheet in the app is keyboard-dismissible
   * without each component needing its own listener.
   */
  @HostListener('document:keydown.escape')
  onEscapePressed() {
    if (this.showMenu()) {
      this.showMenu.set(false);
    } else if (this.showMore()) {
      this.showMore.set(false);
    } else if (this.isProductModalOpen()) {
      this.closeProductModal();
    } else if (this.showCheckout()) {
      this.showCheckout.set(false);
    } else if (this.activeBox()) {
      this.activeBox.set(null);
    }
  }

  // --- Order Flow Methods ---

  closeProductModal() {
    this.isProductModalOpen.set(false);
    setTimeout(() => {
      this.selectedProduct.set(null);
    }, 300); // wait for fade out animation
  }

  onAddedToCart() {
    this.showToast.set(true);
    setTimeout(() => {
      this.showToast.set(false);
    }, 3000);
  }

  closeCheckout() {
    this.showCheckout.set(false);
  }
}
