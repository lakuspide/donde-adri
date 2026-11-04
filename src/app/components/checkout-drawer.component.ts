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
    <div class="fixed inset-0 z-[2000] flex flex-col bg-[var(--bg-main)]/95 backdrop-blur-xl animate-fade-in pointer-events-auto"
         role="dialog"
         aria-modal="true"
         aria-label="Resumen y pedido"
         (pointerdown)="$event.stopPropagation()"
         (pointermove)="$event.stopPropagation()"
         (pointerup)="$event.stopPropagation()">
      
      <div class="flex-1 w-full max-w-2xl mx-auto p-8 flex flex-col h-full relative">
        
        @if (!orderSuccess()) {
          <div class="flex justify-between items-center mb-8">
            <h2 class="font-montserrat font-black text-3xl text-[var(--text-main)]">Resumen</h2>
            <button (click)="closeModal.emit()" class="w-12 h-12 rounded-full bg-[var(--text-main)]/5 flex items-center justify-center text-[var(--text-main)] hover:bg-[var(--text-main)]/20 transition-colors">
              <mat-icon>close</mat-icon>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto touch-pan-y custom-scrollbar pr-4 space-y-6 transition-opacity duration-300">
            @if (cartService.items().length === 0) {
              <div class="h-full flex flex-col items-center justify-center text-[var(--text-main)]/40">
                <mat-icon class="text-6xl mb-4 opacity-50">remove_shopping_cart</mat-icon>
                <p class="font-montserrat text-lg">Tu lista está vacía.</p>
              </div>
            } @else {
              @for (item of cartService.items(); track item.id) {
                <div class="relative flex items-center p-4 rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden min-h-[120px] shadow-md font-card">
                  <!-- Background Image with Gradient Overlay -->
                  <div class="absolute inset-0 w-full h-full bg-black">
                    <img [src]="item.image"
                         [attr.srcset]="srcset(item.image)"
                         sizes="(min-width: 768px) 448px, 100vw"
                         class="absolute inset-0 w-full h-full object-cover opacity-20"
                         alt=""
                         loading="lazy"
                         decoding="async"
                         referrerpolicy="no-referrer">
                    <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-surface)]/95 via-[var(--bg-surface)]/75 to-[var(--bg-surface)]/95"></div>
                  </div>
                  
                  <!-- Content -->
                  <div class="relative z-10 flex-1 flex flex-col justify-center pr-4">
                    <h4 class="text-[var(--text-main)] font-bold text-lg leading-tight mb-1">{{ item.name }}</h4>
                    <p class="text-[var(--text-muted)] text-sm line-clamp-2">{{ item.description }}</p>
                  </div>
                  
                  <!-- Counter -->
                  <div class="relative z-10 flex flex-col items-center gap-2 bg-[var(--bg-hover)]/95 p-3 rounded-xl border border-[var(--border-main)] min-w-[80px]">
                    <div class="flex items-center gap-2">
                      <button (click)="cartService.updateQuantity(item.id, 1)" class="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-[var(--text-main)] hover:bg-white transition-colors">
                        <mat-icon class="text-sm">add</mat-icon>
                      </button>
                      <button (click)="decreaseCartQuantity(item)" class="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-[var(--text-main)] hover:bg-white transition-colors">
                        <mat-icon class="text-sm">remove</mat-icon>
                      </button>
                    </div>
                    <span class="text-[var(--text-main)] font-bold text-xl">{{ item.quantity }}</span>
                  </div>
                </div>
              }
            }
          </div>

          <!-- Remove Confirmation Modal -->
          @if (itemToRemove()) {
            <div class="absolute inset-0 z-[3000] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in pointer-events-auto">
              <div class="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-3xl p-8 max-w-sm w-[90%] mx-auto flex flex-col items-center text-center shadow-2xl animate-scale-in">
                <div class="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-6">
                  <mat-icon class="text-red-400 text-3xl !w-8 !h-8">delete_outline</mat-icon>
                </div>
                <h3 class="text-[var(--text-main)] font-montserrat font-bold text-xl mb-2">¿Quitar este artículo?</h3>
                <p class="text-[var(--text-main)]/60 text-sm mb-8">¿Seguro que quieres quitar «{{ itemToRemove()?.name }}» de tu selección?</p>
                
                <div class="flex gap-4 w-full">
                  <button (click)="cancelRemove()" class="flex-1 py-3 rounded-xl bg-[var(--text-main)]/5 text-[var(--text-main)] font-bold hover:bg-[var(--text-main)]/10 transition-colors">
                    Mantener
                  </button>
                  <button (click)="confirmRemove()" class="flex-1 py-3 rounded-xl bg-red-500/80 text-[var(--text-main)] font-bold hover:bg-red-500 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                    Quitar
                  </button>
                </div>
              </div>
            </div>
          }

          <div class="mt-8 pt-8 border-t border-[var(--border-main)] transition-opacity duration-300">
            <div class="flex justify-between items-end mb-6">
              <span class="text-[var(--text-main)]/60 font-montserrat text-sm">Total estimado</span>
              <span class="text-[var(--text-main)] font-mono text-4xl font-bold">{{ cartService.totalPrice() | appPrice: site.identity().currency : site.identity().locale }}</span>
            </div>
            
            <div class="flex flex-col gap-4">
              <button (click)="showOrderSummary($event)"
                      class="relative w-full py-4 rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold text-lg tracking-tight hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_8px_24px_-6px_rgba(0,0,0,0.35)] flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden"
                      [disabled]="cartService.items().length === 0">
                <mat-icon>receipt_long</mat-icon>
                Ver mi pedido
              </button>

              <button (click)="closeModal.emit()"
                     
                      class="w-full py-4 rounded-full text-[var(--text-muted)] font-medium hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-all text-base">
                Seguir explorando
              </button>
            </div>
          </div>
        } @else {
          <!-- Order summary to read out over the phone: nothing is sent
               from the browser, so the copy says so instead of faking a
               confirmation. -->
          <div class="absolute inset-0 flex flex-col animate-fade-in z-10 bg-[var(--bg-surface)] overflow-y-auto touch-pan-y custom-scrollbar p-8">
            <button (click)="closeModal.emit()"
                    aria-label="Cerrar el resumen del pedido"
                    class="self-end w-12 h-12 rounded-full bg-[var(--text-main)]/5 flex items-center justify-center text-[var(--text-main)] hover:bg-[var(--text-main)]/20 transition-colors">
              <mat-icon>close</mat-icon>
            </button>

            <div class="flex flex-col items-center mb-8 text-center">
              <div class="w-20 h-20 rounded-full bg-[var(--bg-hover)] border border-[var(--border-main)] flex items-center justify-center mb-6 shadow-lg">
                <mat-icon class="text-[var(--color-accent)] text-4xl">call</mat-icon>
              </div>
              <h2 class="font-montserrat font-black text-3xl text-[var(--text-main)] mb-2">Llama y pide</h2>
              <p class="text-[var(--text-muted)] text-sm max-w-sm">
                Preparamos todo al momento. Llámanos y dicta esta lista; el pedido queda confirmado por teléfono.
              </p>
            </div>

            <div class="bg-[var(--bg-hover)]/50 rounded-[2rem] p-6 border border-[var(--border-main)] mb-6">
              <ul class="flex flex-col gap-4">
                @for (line of summaryLines(); track line.id) {
                  <li class="flex items-start justify-between gap-4 text-sm">
                    <span class="text-[var(--text-sec)]">
                      <span class="font-bold text-[var(--text-main)]">{{ line.quantity }}×</span>
                      {{ line.name }}
                    </span>
                    <span class="text-[var(--text-muted)] font-mono whitespace-nowrap">{{ line.total }}</span>
                  </li>
                }
              </ul>

              <div class="mt-6 pt-5 border-t border-[var(--border-main)] flex items-center justify-between">
                <span class="text-[var(--text-muted)] text-sm">Total estimado</span>
                <span class="text-[var(--text-main)] font-mono text-2xl font-bold">
                  {{ cartService.totalPrice() | appPrice: site.identity().currency : site.identity().locale }}
                </span>
              </div>
            </div>

            <p class="text-[var(--text-dim)] text-xs text-center mb-6">
              Los precios son orientativos y pueden variar según disponibilidad.
            </p>

            <div class="flex flex-col gap-3 mt-auto">
              @if (phoneHref(); as href) {
                <a [href]="href"
                   class="w-full py-4 rounded-full bg-[var(--color-accent)] text-center text-[var(--color-on-accent)] font-semibold text-lg tracking-tight hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_8px_24px_-6px_rgba(0,0,0,0.35)] flex items-center justify-center gap-2">
                  <mat-icon>call</mat-icon>
                  Llamar · {{ site.content().contact.phone }}
                </a>
              }

              <button (click)="copySummary()"
                      class="w-full py-4 rounded-full border border-[var(--border-main)] text-[var(--text-main)] font-semibold hover:bg-[var(--bg-hover)] transition-all flex items-center justify-center gap-2">
                <mat-icon>{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
                {{ copied() ? 'Resumen copiado' : 'Copiar resumen' }}
              </button>

              <button (click)="closeModal.emit()"
                      class="w-full py-4 rounded-full text-[var(--text-muted)] font-medium hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-all text-base">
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

  showOrderSummary(event: MouseEvent) {
    event.stopPropagation();
    if (this.cartService.items().length === 0) {
      return;
    }
    this.orderSuccess.set(true);
  }

  /**
   * Puts the list on the clipboard so it can be pasted into a message.
   * Nothing leaves the device: the order is only confirmed on the phone.
   */
  async copySummary(): Promise<void> {
    const lines = this.summaryLines().map(
      (line) => `${line.quantity}× ${line.name} — ${line.total}`,
    );
    const total = this.site.formatPrice(this.cartService.totalPrice());
    const text = [
      `Pedido Donde Adri`,
      ...lines,
      `Total estimado: ${total}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    } catch {
      this.copied.set(false);
    }
  }
}
