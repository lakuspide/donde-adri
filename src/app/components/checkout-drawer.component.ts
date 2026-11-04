import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../services/cart.service';
import { CartItem } from '../models/catalog';
import { IconComponent } from '../shared/icon.component';
import { PricePipe } from '../shared/price.pipe';
import { SiteService } from '../services/site.service';
import { photoSrcset } from '../shared/photo';

@Component({
  selector: 'app-checkout-drawer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, PricePipe],
  template: `
    <div class="fixed inset-0 z-[2000] flex flex-col bg-black/25 backdrop-blur-sm animate-fade-in pointer-events-auto"
         role="dialog"
         aria-modal="true"
         aria-label="Resumen y pedido"
         (pointerdown)="$event.stopPropagation()"
         (pointermove)="$event.stopPropagation()"
         (pointerup)="$event.stopPropagation()">
      
      <div class="flex-1 w-full max-w-2xl mx-auto p-5 sm:p-8 flex flex-col h-full relative">
        
        @if (!orderSuccess()) {
          <div class="flex justify-between items-center mb-5">
            <h2 class="font-montserrat text-3xl text-white drop-shadow-md">Resumen</h2>
            <button (click)="closeModal.emit()" aria-label="Cerrar el resumen"
                    class="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
              <mat-icon>close</mat-icon>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto touch-pan-y custom-scrollbar pr-1 space-y-3 transition-opacity duration-300">
            @if (cartService.items().length === 0) {
              <div class="h-full flex flex-col items-center justify-center text-white/60">
                <mat-icon class="text-6xl mb-4 opacity-50">remove_shopping_cart</mat-icon>
                <p class="font-montserrat text-lg">Tu lista está vacía.</p>
              </div>
            } @else {
              @for (item of cartService.items(); track item.id) {
                <div class="relative flex items-center p-4 rounded-2xl border border-white/25 bg-black/30 backdrop-blur-md overflow-hidden min-h-[112px] shadow-lg font-card">
                  <div class="absolute inset-0 w-full h-full bg-black">
                    <img [src]="item.image"
                         [attr.srcset]="srcset(item.image)"
                         sizes="(min-width: 768px) 448px, 100vw"
                         class="absolute inset-0 w-full h-full object-cover opacity-30"
                         alt=""
                         loading="lazy"
                         decoding="async"
                         referrerpolicy="no-referrer">
                    <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-black/80"></div>
                  </div>
                  
                  <div class="relative z-10 flex-1 flex flex-col justify-center pr-4">
                    <h4 class="text-white font-bold text-lg leading-tight mb-1">{{ item.name }}</h4>
                    <p class="text-white/75 text-sm line-clamp-2">{{ item.description }}</p>
                  </div>
                  
                  <div class="relative z-10 flex flex-col items-center gap-2 bg-white/10 p-3 rounded-xl border border-white/20 min-w-[80px]">
                    <div class="flex items-center gap-2">
                      <button (click)="cartService.updateQuantity(item.id, 1)" aria-label="Añadir una unidad"
                              class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors">
                        <mat-icon class="text-sm">add</mat-icon>
                      </button>
                      <button (click)="decreaseCartQuantity(item)" aria-label="Quitar una unidad"
                              class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors">
                        <mat-icon class="text-sm">remove</mat-icon>
                      </button>
                    </div>
                    <span class="text-white font-bold text-xl">{{ item.quantity }}</span>
                  </div>
                </div>
              }
            }
          </div>

          @if (itemToRemove()) {
            <div class="absolute inset-0 z-[3000] flex items-center justify-center bg-black/65 backdrop-blur-sm animate-fade-in pointer-events-auto">
              <div class="bg-black/45 backdrop-blur-md border border-white/25 rounded-3xl p-6 max-w-sm w-[92%] mx-auto flex flex-col items-center text-center shadow-2xl animate-scale-in">
                <div class="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center mb-5">
                  <mat-icon class="text-red-300 text-3xl !w-8 !h-8">delete_outline</mat-icon>
                </div>
                <h3 class="text-white font-montserrat text-xl mb-2">¿Quitar este artículo?</h3>
                <p class="text-white/70 text-sm mb-6">¿Seguro que quieres quitar «{{ itemToRemove()?.name }}» de tu selección?</p>
                
                <div class="flex gap-3 w-full">
                  <button (click)="cancelRemove()" class="flex-1 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold hover:bg-white/20 transition-colors">
                    Mantener
                  </button>
                  <button (click)="confirmRemove()" class="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-400 transition-colors">
                    Quitar
                  </button>
                </div>
              </div>
            </div>
          }

          <div class="mt-5 pt-5 border-t border-white/20 transition-opacity duration-300">
            <div class="flex justify-between items-end mb-4">
              <span class="text-white/65 font-montserrat text-sm">Total estimado</span>
              <span class="text-white font-mono text-3xl font-bold drop-shadow-md">{{ cartService.totalPrice() | appPrice: site.identity().currency : site.identity().locale }}</span>
            </div>
            
            <div class="flex flex-col gap-2.5">
              <button (click)="showOrderSummary($event)"
                      class="relative w-full py-3.5 rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold text-lg tracking-tight hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_8px_24px_-6px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                      [disabled]="cartService.items().length === 0">
                <mat-icon>receipt_long</mat-icon>
                Ver mi pedido
              </button>

              <button (click)="closeModal.emit()"
                      class="w-full py-3 rounded-full text-white/70 font-medium hover:text-white hover:bg-white/10 transition-all text-base">
                Seguir explorando
              </button>
            </div>
          </div>
        } @else {
          <!-- Order summary to read out over the phone: nothing is sent from
               the browser, so the copy says so instead of faking a confirmation. -->
          <div class="absolute inset-0 flex flex-col animate-fade-in z-10 bg-black/30 backdrop-blur-md overflow-y-auto touch-pan-y custom-scrollbar p-5 sm:p-8">
            <button (click)="closeModal.emit()"
                    aria-label="Cerrar el resumen del pedido"
                    class="self-end w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
              <mat-icon>close</mat-icon>
            </button>

            <div class="flex flex-col items-center mb-6 text-center">
              <div class="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-4 shadow-lg">
                <mat-icon class="text-[var(--color-accent)] text-4xl">call</mat-icon>
              </div>
              <h2 class="font-montserrat text-3xl text-white mb-2 drop-shadow-md">Llama y pide</h2>
              <p class="text-white/75 text-sm max-w-sm">
                Preparamos todo al momento. Llámanos y dicta esta lista; el pedido queda confirmado por teléfono.
              </p>
            </div>

            <div class="bg-white/10 rounded-3xl p-5 border border-white/20 mb-5">
              <ul class="flex flex-col gap-3">
                @for (line of summaryLines(); track line.id) {
                  <li class="flex items-start justify-between gap-4 text-sm">
                    <span class="text-white/85">
                      <span class="font-bold text-white">{{ line.quantity }}×</span>
                      {{ line.name }}
                    </span>
                    <span class="text-white/75 font-mono whitespace-nowrap">{{ line.total }}</span>
                  </li>
                }
              </ul>

              <div class="mt-5 pt-4 border-t border-white/20 flex items-center justify-between">
                <span class="text-white/70 text-sm">Total estimado</span>
                <span class="text-white font-mono text-2xl font-bold">
                  {{ cartService.totalPrice() | appPrice: site.identity().currency : site.identity().locale }}
                </span>
              </div>
            </div>

            <p class="text-white/55 text-xs text-center mb-5">
              Los precios son orientativos y pueden variar según disponibilidad.
            </p>

            <div class="flex flex-col gap-2.5 mt-auto">
              @if (phoneHref(); as href) {
                <a [href]="href"
                   class="w-full py-3.5 rounded-full bg-[var(--color-accent)] text-center text-[var(--color-on-accent)] font-semibold text-lg tracking-tight hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_8px_24px_-6px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2">
                  <mat-icon>call</mat-icon>
                  Llamar · {{ site.content().contact.phone }}
                </a>
              }

              <button (click)="copySummary()"
                      class="w-full py-3.5 rounded-full border border-white/30 text-white font-semibold hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                <mat-icon>{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
                {{ copied() ? 'Resumen copiado' : 'Copiar resumen' }}
              </button>

              <button (click)="closeModal.emit()"
                      class="w-full py-3 rounded-full text-white/70 font-medium hover:text-white hover:bg-white/10 transition-all text-base">
                Volver a la carta
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class CheckoutDrawerComponent {
  /** Responsive variants for the generated photographs. */
  readonly srcset = photoSrcset;
  cartService = inject(CartService);
  readonly site = inject(SiteService);

  closeModal = output<void>();

  /** True once the visitor asks to see the list to read out over the phone. */
  orderSuccess = signal(false);
  itemToRemove = signal<CartItem | null>(null);
  copied = signal(false);

  /** `tel:` link for the restaurant, or null when no phone is configured. */
  readonly phoneHref = computed(() => this.site.contactLink('phone'));

  /** Cart lines with their line total already formatted. */
  readonly summaryLines = computed(() =>
    this.cartService.items().map((line) => ({
      id: line.id,
      name: line.name,
      quantity: line.quantity,
      total:
        line.price === null
          ? 'bajo consulta'
          : this.site.formatPrice(line.price * line.quantity),
    })),
  );

  decreaseCartQuantity(item: CartItem) {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item.id, -1);
    } else {
      this.itemToRemove.set(item);
    }
  }

  confirmRemove() {
    const item = this.itemToRemove();
    if (item) {
      this.cartService.removeItem(item.id);
      this.itemToRemove.set(null);
    }
  }

  cancelRemove() {
    this.itemToRemove.set(null);
  }

  showOrderSummary(event: Event) {
    event.stopPropagation();
    if (this.cartService.items().length === 0) return;
    this.orderSuccess.set(true);
  }

  async copySummary() {
    const text = this.summaryLines()
      .map((line) => `${line.quantity}× ${line.name} — ${line.total}`)
      .concat(
        `Total: ${this.site.formatPrice(this.cartService.totalPrice())}`,
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    } catch {
      // Clipboard may be blocked; the list is still readable on screen.
    }
  }
}
