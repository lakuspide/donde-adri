import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../services/cart.service';
import { CatalogItem } from '../models/catalog';
import { SiteService } from '../services/site.service';
import { createParticleExplosion } from '../shared/particle-effect';
import { IconComponent } from '../shared/icon.component';
import { PricePipe } from '../shared/price.pipe';
import { photoSrcset } from '../shared/photo';

/**
 * Item detail.
 *
 * Presets with `features.cart` get quantity controls and "Add to cart";
 * information-only presets (portfolio, services, property) get contact actions
 * instead. Prices are hidden when `features.prices` is off or the item has no
 * price.
 */
@Component({
  selector: 'app-product-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, PricePipe],
  template: `
    <div class="fixed inset-0 z-[1000] flex flex-col animate-fade-in pointer-events-auto"
         role="dialog"
         aria-modal="true"
         [attr.aria-label]="product()?.name ? 'Detalles del producto: ' + product()?.name : 'Detalles del producto'"
         (pointerdown)="$event.stopPropagation()"
         (pointermove)="$event.stopPropagation()"
         (pointerup)="$event.stopPropagation()">
      
      <!-- Full Screen Background Image. A real photograph is shown bright,
           with a softer scrim; the line illustrations stay dimmed. -->
      <div class="absolute inset-0 w-full h-full bg-black/45">
         <img [src]="product()?.image"
              [attr.srcset]="srcset(product()?.image)"
              sizes="100vw"
              alt=""
              decoding="async"
              class="absolute inset-0 w-full h-full object-cover"
              [class.opacity-90]="hasPhoto()"
              [class.opacity-40]="!hasPhoto()"
              referrerpolicy="no-referrer" />
         @if (hasPhoto()) {
           <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10"></div>
         } @else {
           <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/20"></div>
         }
      </div>
      
      <!-- Details Area (Pushed to bottom) -->
      <div class="flex-1 flex flex-col justify-end p-4 relative z-20 animate-slide-up pb-5">
        <div class="bg-black/40 backdrop-blur-md rounded-[24px] p-5 border border-white/25 shadow-2xl">
          <div class="flex justify-between items-start mb-1 gap-2">
            <h2 class="font-montserrat text-xl text-white leading-tight drop-shadow-lg">{{ product()?.name }}</h2>
            @if (showPrice()) {
              <span class="text-white/75 font-mono text-lg font-bold whitespace-nowrap drop-shadow-lg">
                {{ product()?.price | appPrice: site.identity().currency : site.identity().locale }}
              </span>
            }
          </div>
          
          <div class="w-8 h-1 bg-white/40 rounded-full mb-3"></div>
          
          <p class="text-white/85 text-sm leading-snug mb-4 font-light line-clamp-3">
            {{ product()?.description }}
          </p>
          
          <!-- Order or contact controls -->
          <div class="mt-auto flex flex-col gap-3">
            @if (canOrder()) {
              <div class="flex items-center justify-between bg-white/10 rounded-xl p-3 border border-white/20 backdrop-blur-md">
                <span class="text-white/85 font-medium text-sm">Cantidad</span>
                <div class="flex items-center gap-3">
                  <button (click)="decreaseQuantity()" 
                          class="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors active:scale-95 border border-white/20"
                          [class.opacity-50]="orderQuantity() <= 1"
                          [disabled]="orderQuantity() <= 1">
                    <mat-icon style="font-size: 20px; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;">remove</mat-icon>
                  </button>
                  <span class="text-white font-mono text-xl w-6 text-center font-bold">{{ orderQuantity() }}</span>
                  <button (click)="increaseQuantity()" 
                          class="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors active:scale-95 border border-white/20">
                    <mat-icon style="font-size: 20px; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;">add</mat-icon>
                  </button>
                </div>
              </div>
              
              <button (click)="addToOrder($event)" 
                      class="w-full py-3.5 rounded-xl bg-[var(--color-accent)] text-white font-semibold text-sm hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-2 active:scale-[0.98]">
                <mat-icon style="font-size: 20px; width: 20px; height: 20px;">check_circle</mat-icon>
                Añadir al carrito
              </button>
            } @else {
              <div class="bg-white/10 rounded-xl p-4 border border-white/20">
                <p class="text-white font-semibold text-sm mb-1">Disponible bajo consulta</p>
                <p class="text-white/70 text-xs leading-relaxed">Consúltanos disponibilidad, precio o una visita.</p>
              </div>

              @if (emailHref() || phoneHref()) {
                <div class="grid grid-cols-2 gap-3">
                  @if (emailHref(); as href) {
                    <a [href]="href"
                       class="py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
                      <mat-icon style="font-size: 18px; width: 18px; height: 18px;">mail</mat-icon>
                      Correo
                    </a>
                  }
                  @if (phoneHref(); as href) {
                    <a [href]="href"
                       class="py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
                      <mat-icon style="font-size: 18px; width: 18px; height: 18px;">call</mat-icon>
                      Llamar
                    </a>
                  }
                </div>
              }
            }

            <button (click)="closeModal.emit()"
                    class="w-full py-2 text-white/70 font-bold text-xs hover:text-white transition-colors">
              Volver a la lista
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProductModalComponent {
  cartService = inject(CartService);
  readonly site = inject(SiteService);

  product = input<CatalogItem | null>(null);

  closeModal = output<void>();
  addedToCart = output<void>();

  orderQuantity = signal(1);

  readonly showPrice = computed(
    () => this.site.features().prices && this.product()?.price != null,
  );
  /** Responsive variants for the generated photographs. */
  readonly srcset = photoSrcset;

  /** True when the item shows a photograph instead of the line artwork. */
  readonly hasPhoto = computed(() =>
    /\.(jpe?g|png|webp|avif)$/i.test(this.product()?.image ?? ''),
  );

  readonly canOrder = computed(
    () => this.site.features().cart && this.product()?.price != null,
  );
  readonly emailHref = computed(() => this.site.contactLink('email'));
  readonly phoneHref = computed(() => this.site.contactLink('phone'));

  increaseQuantity() {
    this.orderQuantity.update((q) => q + 1);
  }

  decreaseQuantity() {
    this.orderQuantity.update((q) => Math.max(1, q - 1));
  }

  addToOrder(event: MouseEvent) {
    event.stopPropagation();
    createParticleExplosion(event);

    const currentProduct = this.product();
    if (currentProduct) {
      this.cartService.addItem(currentProduct, this.orderQuantity());
    }

    this.addedToCart.emit();
    this.closeModal.emit();
  }
}
