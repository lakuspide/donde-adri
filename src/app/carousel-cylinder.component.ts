import { Component, signal, computed, inject, ViewChild, HostListener, ChangeDetectionStrategy } from '@angular/core';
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
import { TopHeaderComponent } from './components/top-header.component';
import { HeroSectionComponent } from './components/hero-section.component';
import { photoSrcset, photoPreview } from './shared/photo';
import { SectorSwitcherComponent } from './components/sector-switcher.component';
import { Carousel3dComponent, DisplayCard } from './components/carousel-3d.component';
import { PwaUpdateService } from './services/pwa-update.service';
import { IconComponent } from './shared/icon.component';
import { SiteService } from './services/site.service';
import { paginate, wrapPage } from './shared/paginate';

/** Items shown per page. No infinite scroll: a page is a fixed, local chunk. */
const ITEMS_PER_PAGE = 16;

@Component({
  selector: 'app-carousel-cylinder',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, ProductModalComponent, CheckoutDrawerComponent, LocationsSectionComponent, TermsSectionComponent, HistorySectionComponent, TopHeaderComponent, HeroSectionComponent, Carousel3dComponent, SectorSwitcherComponent],
  template: `
    <div class="w-full min-h-screen text-[var(--text-sec)] font-sans overflow-x-hidden relative">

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

      <!-- CATALOG SECTION (Compact Layout) -->
      <section class="absolute inset-0 w-full h-[100dvh] z-[40] transition-opacity duration-500 flex flex-col"
               [class.opacity-0]="appMode() !== 'catalog'"
               [class.pointer-events-none]="appMode() !== 'catalog'"
               [attr.inert]="appMode() !== 'catalog' ? '' : null"
               [attr.aria-hidden]="appMode() !== 'catalog' ? 'true' : null">
        
        <!-- FIXED TOP HEADER -->
        <div class="flex-none w-full pt-safe z-[200]">
          <app-top-header
            (resetView)="resetToHome()"
            [compact]="viewState() === 'items'">
          </app-top-header>
        </div>

        <!-- MAIN SCROLLABLE/FIXED CONTENT -->
        <div class="flex-1 w-full relative z-10 transition-all duration-500 scroll-smooth scroll-x-locked touch-pan-y"
             [class.overflow-y-auto]="activeBox() === null"
             [class.overflow-hidden]="activeBox() !== null">
             
          <div class="w-full flex flex-col items-center pb-[max(1rem,env(safe-area-inset-bottom))] relative"
               [class.min-h-full]="activeBox() === null"
               [class.h-full]="activeBox() !== null">
          
          <!-- About / special offer teaser -->
          @if (site.features().about && (activeBox() === null || activeBox() === 'about')) {
            <app-history-section
              [activeBox]="activeBox()"
              (setActiveBox)="activeBox.set($event)"
              (openMenu)="showMenu.set(true)">
            </app-history-section>
          }

          <!-- CATALOG SECTION -->
          @if (activeBox() === null || activeBox() === 'catalog') {
            <!-- The carousel cards are the controls; selecting one also leaves
                 the compact home teaser layout for the full catalog view. -->
             <div id="system-section" class="relative w-full flex-1 min-h-0 flex flex-col items-center justify-center pointer-events-auto mb-1 touch-pan-y transition-all duration-300">

              <!-- The back control lives in the footer, below the list, so it
                   never sits on top of a product card. -->

      <!-- The category name is announced to screen readers, but the visual
           heading is omitted: the selected carousel card already provides it. -->
      <h1 class="sr-only">{{ activeCategory()?.name }}</h1>

      <!-- 3D Carousel Component (Only for Categories) -->
      <div [class.hidden]="viewState() !== 'categories'" class="w-full flex-1 flex flex-col items-center justify-center">
        @defer (on viewport) {
          <app-carousel-3d
            #carousel3d
            [cards]="categoryCards()"
            [viewState]="viewState()"
            [isTransitioning]="isTransitioning()"
            (cardSelected)="onCardSelect($event)"
            (dragged)="onCarouselDrag()">
          </app-carousel-3d>
        } @placeholder {
          <div class="w-full h-[400px] flex items-center justify-center">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--text-dim)]"></div>
          </div>
        }
      </div>

      <!-- Grid View for Items: 16 per page, horizontal pager, vertical scroll inside a page -->
      <div [class.hidden]="viewState() !== 'items'"
           class="w-full flex-1 min-h-0 flex flex-col transition-opacity duration-300"
           [class.opacity-0]="isTransitioning()">

        <div class="relative flex-1 min-h-0 overflow-hidden">
          <div #itemsTrack
               class="flex h-full will-change-transform"
               [class.transition-transform]="!isPagingDrag()"
               [class.duration-500]="!isPagingDrag()"
               [class.ease-out]="!isPagingDrag()"
               [style.transform]="'translateX(calc(' + (-currentPage() * 100) + '% + ' + pageDragPx() + 'px))'"
               (pointerdown)="onPagePointerDown($event)"
               (pointermove)="onPagePointerMove($event)"
               (pointerup)="onPagePointerUp($event)"
               (pointercancel)="onPagePointerUp($event)">
            @for (page of paginatedItems(); track $index) {
             <div class="w-full min-w-0 h-full flex-shrink-0 px-4 pt-3 md:pt-4 pb-16 overflow-y-auto scroll-x-locked overscroll-contain touch-pan-y"
                   [attr.data-page-index]="$index">
                <!-- 2 cards per row on phones, 4 from tablet up (16 is a
                     multiple of both). A wrapping row instead of a grid so the
                     last, incomplete row stays centered; the block itself is
                     capped and centered on tablets and desktops. -->
                <div class="flex flex-wrap justify-center gap-2 pb-4 w-full max-w-5xl mx-auto">
                  @for (item of page; track item.id) {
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
                      <span class="relative text-sm font-card text-center text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] line-clamp-2 leading-tight w-full">{{item.title}}</span>
                      <span class="relative text-[10px] text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] mt-1">{{item.price}}</span>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Page position and controls: dots, counter and arrows, no infinite scroll -->
        @if (pageCount() > 1) {
         <div class="flex-none h-9 flex items-center justify-center gap-1.5"
               role="group"
                aria-label="Páginas de variantes">
            <button type="button"
                     class="w-8 h-8 rounded-full bg-black/20 border border-white/35 flex items-center justify-center text-white active:scale-95 transition-all"
                    aria-label="Página anterior"
                    (click)="previousPage()">
              <mat-icon>chevron_left</mat-icon>
            </button>

            @for (page of paginatedItems(); track $index; let pageIndex = $index) {
              <button type="button"
                       class="p-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/60"
                      [attr.aria-label]="'Ir a la página ' + (pageIndex + 1)"
                      [attr.aria-current]="currentPage() === pageIndex ? 'true' : null"
                      (click)="goToPage(pageIndex)">
                <span class="block h-1.5 w-1.5 rounded-full transition-all duration-300"
                      [style.background-color]="currentPage() === pageIndex ? 'var(--color-accent)' : 'var(--text-dim)'"
                      [style.opacity]="currentPage() === pageIndex ? '1' : '0.5'"
                      [style.transform]="currentPage() === pageIndex ? 'scale(1.4)' : 'scale(1)'"></span>
              </button>
            }
            <span class="ml-1 text-[10px] font-mono text-[var(--text-dim)] tabular-nums">{{ currentPage() + 1 }}/{{ pageCount() }}</span>

            <button type="button"
                     class="w-8 h-8 rounded-full bg-black/20 border border-white/35 flex items-center justify-center text-white active:scale-95 transition-all"
                    aria-label="Página siguiente"
                    (click)="nextPage()">
              <mat-icon>chevron_right</mat-icon>
            </button>
          </div>
        }

        <div class="flex-none h-11 flex items-center justify-center">
          <button (click)="goBack(); $event.stopPropagation()"
                  class="flex items-center gap-1.5 bg-black/25 backdrop-blur-sm border border-white/35 px-4 py-2 rounded-full hover:bg-black/35 transition-all text-white shadow-md active:scale-95">
            <mat-icon class="!text-[18px] !w-4 !h-4">arrow_back</mat-icon>
            <span class="text-xs font-card">Volver</span>
          </button>
        </div>
      </div>
      @if (viewState() === 'categories') {
        <div class="relative w-full flex-none flex flex-col items-center z-[200] pointer-events-none pb-3 transition-opacity duration-500"
             [class.opacity-0]="isProductModalOpen()">
          <p class="text-[var(--text-dim)] text-[9px] font-montserrat flex items-center gap-3 mb-1 drop-shadow-md">
            <mat-icon class="text-[14px] !w-3.5 !h-3.5 animate-bounce">
              touch_app
            </mat-icon>
            Toca para ver las especialidades
          </p>
          <div class="w-px h-5 bg-gradient-to-b from-[var(--text-dim)]/60 to-transparent"></div>
        </div>
      }
    </div> <!-- Closes system-section -->

      } <!-- Closes activeBox() === null || activeBox() === 'catalog' -->

      <!-- Branch / store tiles (detail panels are fixed overlays) -->
      @if (showLocationsSection()) {
        <app-locations-section
          [activeBox]="activeBox()"
          (setActiveBox)="activeBox.set($event)">
        </app-locations-section>
      }

      <!-- Legal terms tile (detail panel is a fixed overlay) -->
      @if (showTermsSection()) {
        <app-terms-section
          [activeBox]="activeBox()"
          (setActiveBox)="activeBox.set($event)">
        </app-terms-section>
      }

    </div> <!-- Closes flex-col relative content -->
    </div> <!-- Closes flex-1 scroll container -->


      <!-- Daily menu poster. It lives outside the content stacking context so
           it always sits above the logo header. -->
      @if (showMenu() && menuPhoto(); as photo) {
        <div class="fixed inset-0 z-[4000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
             role="dialog"
             aria-modal="true"
             [attr.aria-label]="site.content().promo.label"
             >
          <button (click)="showMenu.set(false)"
                  aria-label="Cerrar el menú del día"
                  class="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 border border-white/30 flex items-center justify-center text-white hover:bg-black/70 transition-colors">
            <mat-icon>close</mat-icon>
          </button>
          <img [src]="photo"
               [attr.srcset]="srcset(photo)"
               sizes="(min-width: 768px) 42rem, 92vw"
               [alt]="site.content().promo.label + ' de Donde Adri'"
               class="max-h-[88dvh] w-auto max-w-full object-contain rounded-2xl shadow-2xl" />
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

    <!-- Floating Action Buttons -->
     <div class="absolute bottom-4 right-4 z-[500] flex flex-col gap-4">
      <!-- Cart Indicator -->
      @if (site.features().cart && cartService.totalItems() > 0 && (activeBox() === null || activeBox() === 'catalog')) {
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
  /** Daily menu poster, opened as an overlay above the header. */
  readonly menuPhoto = computed(() => this.site.content().promo.image ?? null);

  /** Responsive variants for the generated photographs. */
  readonly srcset = photoSrcset;

  enterCatalog() {
    this.appMode.set('catalog');
  }

  viewState = signal<'categories' | 'items'>('categories');
  activeCategory = signal<CatalogCategory | null>(null);
  
  cartService = inject(CartService);

  isTransitioning = signal(false);
  categoryProgress = signal(1);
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
  isProductModalOpen = signal(false);
  selectedProduct = signal<CatalogItem | null>(null);
  showToast = signal(false);

  categoryCards = computed<DisplayCard[]>(() => {
    return this.catalogService.categories().map(c => ({
      id: c.id,
      title: c.name,
      subtitle: c.subtitle,
      meta: c.items.length === 1 ? '1 especialidad' : `${c.items.length} variantes`,
      icon: c.icon,
      image: c.image,
      originalData: c
    }));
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

  paginatedItems = computed(() => {
    if (this.viewState() !== 'items') return [];
    return paginate(this.itemCards(), ITEMS_PER_PAGE);
  });

  /** Raw page index; clamped by `currentPage()` if the list shrinks. */
  itemsPage = signal(0);
  /** Live horizontal drag offset, in px. */
  pageDragPx = signal(0);
  isPagingDrag = signal(false);

  itemPages = computed(() => this.paginatedItems());
  pageCount = computed(() => this.itemPages().length);
  currentPage = computed(() =>
    Math.min(this.itemsPage(), Math.max(0, this.pageCount() - 1)),
  );

  /** Timestamp of the last page drag, used to swallow the click it produces. */
  private lastPageDragAt = 0;
  private pagingPointerId: number | null = null;
  private pageAxis: 'pending' | 'x' | 'y' = 'pending';
  private pageStartX = 0;
  private pageStartY = 0;
  private pageLastX = 0;
  private pageLastTime = 0;
  private pageVelocity = 0;

  private readonly locationIds = computed(
    () => new Set<PanelId>(this.site.content().locations.map((location) => location.id)),
  );

  /** The directory is shown on the home flow and while one of its details is open. */
  readonly showLocationsSection = computed(() => {
    if (!this.site.features().locations || this.site.content().locations.length === 0) {
      return false;
    }
    const box = this.activeBox();
    return box === null || this.locationIds().has(box);
  });

  readonly showTermsSection = computed(
    () => this.site.features().terms && (this.activeBox() === null || this.activeBox() === 'terms'),
  );

  onCarouselDrag() {
    // Removed audio for wireframe
  }

  onCardSelect(card: DisplayCard) {
    if (this.viewState() === 'categories') {
      // Transition to items view and leave the compact home teaser layout.
      this.activeBox.set('catalog');
      this.isTransitioning.set(true);
      this.itemsPage.set(0);
      this.pageDragPx.set(0);
      if (this.carousel3d) {
        this.categoryProgress.set(this.carousel3d.progress());
      }
      
      // Play a subtle sound
      // Removed audio for wireframe
      
      // Warm the first grid page at 480 px before the view swaps. Without
      // this the cards appeared empty for a beat on a cold mobile visit.
      const category = card.originalData as CatalogCategory;
      for (const item of category.items.slice(0, ITEMS_PER_PAGE)) {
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
      }, 300); // Wait for fade out
      
    } else {
      // A horizontal page drag must not open the item it started on.
      if (performance.now() - this.lastPageDragAt < 350) {
        return;
      }

      // Item selected
      this.selectedProduct.set(card.originalData as CatalogItem);
      this.isProductModalOpen.set(true);
    }
  }

  // --- Item pager ------------------------------------------------------
  //
  // 16 items per page, horizontal swipe/arrow to change page, vertical
  // scroll inside the page to reach the last row. Pages wrap around, like
  // the category carousel.

  goToPage(page: number) {
    if (this.pageCount() <= 1) return;
    this.pageDragPx.set(0);
    this.itemsPage.set(wrapPage(page, this.pageCount()));
  }

  nextPage() {
    this.goToPage(this.currentPage() + 1);
  }

  previousPage() {
    this.goToPage(this.currentPage() - 1);
  }

  onPagePointerDown(e: PointerEvent) {
    if (this.pageCount() <= 1 || this.isTransitioning()) return;
    // Arrows and dots live inside the pager; they must not start a drag.
    if ((e.target as HTMLElement).closest('button')) return;

    this.pagingPointerId = e.pointerId;
    this.pageAxis = 'pending';
    this.pageStartX = e.clientX;
    this.pageStartY = e.clientY;
    this.pageLastX = e.clientX;
    this.pageLastTime = performance.now();
    this.pageVelocity = 0;
    this.pageDragPx.set(0);
  }

  onPagePointerMove(e: PointerEvent) {
    if (this.pagingPointerId !== e.pointerId) return;

    const deltaX = e.clientX - this.pageStartX;
    const deltaY = e.clientY - this.pageStartY;

    if (this.pageAxis === 'pending') {
      if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
      // Lock the axis once: a vertical gesture belongs to the page's own
      // scroll, a horizontal one belongs to the pager.
      this.pageAxis = Math.abs(deltaX) > Math.abs(deltaY) ? 'x' : 'y';
      if (this.pageAxis === 'y') return;

      const el = e.currentTarget as HTMLElement;
      el.setPointerCapture(e.pointerId);
      this.isPagingDrag.set(true);
    }

    if (this.pageAxis !== 'x') return;

    this.pageDragPx.set(deltaX);

    const now = performance.now();
    const dt = now - this.pageLastTime;
    if (dt > 0) {
      this.pageVelocity = (e.clientX - this.pageLastX) / dt;
    }
    this.pageLastX = e.clientX;
    this.pageLastTime = now;
  }

  onPagePointerUp(e: PointerEvent) {
    if (this.pagingPointerId !== e.pointerId) return;

    const wasHorizontal = this.pageAxis === 'x';
    const drag = this.pageDragPx();
    const velocity = this.pageVelocity;

    this.pagingPointerId = null;
    this.pageAxis = 'pending';

    if (!wasHorizontal) {
      return;
    }

    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    this.isPagingDrag.set(false);
    this.pageDragPx.set(0);
    this.lastPageDragAt = performance.now();

    const threshold = Math.min(120, Math.max(40, el.clientWidth * 0.18));
    let delta = 0;
    if (drag < -threshold || velocity < -0.45) {
      delta = 1;
    } else if (drag > threshold || velocity > 0.45) {
      delta = -1;
    }

    if (delta !== 0) {
      this.goToPage(this.currentPage() + delta);
    }
  }

  goBack() {
    if (this.isTransitioning() || this.isProductModalOpen()) return;
    
    this.isTransitioning.set(true);
    
    setTimeout(() => {
      this.viewState.set('categories');
      this.activeCategory.set(null);
      if (this.carousel3d) {
        this.carousel3d.setProgress(this.categoryProgress());
      }
      this.isTransitioning.set(false);
    }, 300);
  }

  // --- View Methods ---

  /** Opens a content panel from an external control or deep link. */
  openPanel(panel: PanelId) {
    this.activeBox.set(panel);
  }

  resetToHome() {
    this.closeProductModal();
    this.showCheckout.set(false);
    this.showMenu.set(false);
    
    setTimeout(() => {
      this.activeBox.set(null);
      this.viewState.set('categories');
      this.activeCategory.set(null);
    }, 100);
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
    this.showToast.set(false);
    this.cartService.clearCart();
    this.activeBox.set(null);
    this.viewState.set('categories');
    this.activeCategory.set(null);
    this.isTransitioning.set(false);
    if (this.carousel3d) {
      this.carousel3d.setProgress(1);
    }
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
