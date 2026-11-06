import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelId } from '../models/panel';
import { SiteService } from '../services/site.service';
import { IconComponent } from '../shared/icon.component';
import { photoSrcset } from '../shared/photo';

/**
 * About / promo section.
 *
 * The home card shows the active promo when the preset enables one, otherwise
 * it falls back to the about title. Both open the same panel, which also carries
 * the contact details used by information-only presets.
 */
@Component({
  selector: 'app-history-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  imports: [CommonModule, IconComponent],
  template: `
    <div class="w-full max-w-md mx-auto px-4 mb-6 mt-4 transition-all duration-500" [class.flex-1]="activeBox() === 'about'">
      @if (activeBox() === null) {
        @if (promoImage(); as photo) {
          <button (click)="openPromo()" [attr.aria-label]="'Ver ' + site.content().promo.label" class="w-full min-h-[200px] border border-white/35 rounded-2xl p-5 bg-black/35 transition-transform duration-300 hover:scale-[1.01] flex flex-col items-center justify-end pointer-events-auto relative overflow-hidden group">
            <img [src]="photo"
                 [attr.srcset]="srcset(photo)"
                 sizes="(min-width: 768px) 448px, 72vw"
                 alt=""
                 aria-hidden="true"
                 loading="lazy"
                 decoding="async"
                 class="absolute inset-0 w-full h-full object-contain object-center opacity-95 transition-opacity duration-500 group-hover:opacity-100" />
            <div class="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/25 to-transparent"></div>
            <span class="relative rounded-full bg-black/65 border border-white/25 px-3 py-1 text-[11px] text-white backdrop-blur-sm">
              Ver menú completo
            </span>
          </button>
        } @else {
          <article class="w-full border border-white/35 rounded-2xl px-4 py-4 bg-transparent flex flex-col items-center text-center gap-2 font-card">
            <span class="text-white text-xl drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{{ site.content().promo.label }}</span>
            <p class="text-white/95 text-sm leading-snug drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{{ site.content().promo.detail }}</p>
            @if (phoneHref(); as href) {
              <a [href]="href" class="mt-1 rounded-full border border-white/35 bg-black/20 px-4 py-2 text-xs text-white hover:bg-black/35 transition-colors">
                Llamar para consultar
              </a>
            }
          </article>
        }
      } @else {
         <div class="fixed inset-0 z-[150] bg-black/25 backdrop-blur-sm overflow-y-auto pt-20 pb-8 px-4 animate-slide-up flex flex-col items-center">
           <button (click)="setActiveBox.emit(null)"
                   aria-label="Cerrar el panel de información"
                   class="fixed top-4 left-4 z-[200] w-10 h-10 rounded-full bg-black/30 border border-white/30 flex items-center justify-center text-white hover:bg-black/45 transition-colors shadow-lg">
            <mat-icon>close</mat-icon>
          </button>
           <div class="w-full max-w-md bg-black/25 backdrop-blur-md border border-white/30 rounded-3xl p-5 shadow-xl mt-8">
            @if (site.content().about.photo; as photo) {
              <img [src]="photo"
                   [attr.srcset]="srcset(photo)"
                   sizes="(min-width: 768px) 448px, 72vw"
                   alt="Fachada de Donde Adri"
                   loading="lazy"
                   decoding="async"
                   class="w-full h-44 object-cover rounded-[1.75rem] border border-[var(--border-main)] mb-8" />
            }
             <h2 class="font-montserrat text-2xl text-white mb-5 text-center drop-shadow-md">{{ site.content().about.title }}</h2>
             <div class="text-white/90 leading-relaxed space-y-4">
               <p class="italic text-lg text-white/90 mb-5 text-center border-b border-white/25 pb-4">{{ site.content().about.lead }}</p>

              @if (reviewsHref(); as href) {
                <a [href]="href"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="mb-5 flex items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-center text-sm font-semibold text-[var(--color-on-accent)] shadow-lg transition-all hover:brightness-110 active:scale-[0.98]">
                  <mat-icon class="!text-[18px]">star</mat-icon>
                  Déjanos una reseña en Google
                </a>
              }

              @for (paragraph of site.content().about.paragraphs; track $index) {
                <p>{{ paragraph }}</p>
              }

              @if (gallery().length) {
                <div class="grid grid-cols-3 gap-2 pt-2">
                  @for (item of gallery(); track item.src) {
                    <img [src]="item.src"
                         [attr.srcset]="srcset(item.src)"
                         sizes="(min-width: 768px) 144px, 30vw"
                         [alt]="item.alt"
                         loading="lazy"
                         decoding="async"
                         class="w-full aspect-square object-cover rounded-xl border border-[var(--border-main)]" />
                  }
                </div>
              }

              @if (emailHref() || phoneHref() || socialLinks().length) {
                <div class="pt-6 border-t border-[var(--border-main)] flex flex-col gap-3">
                  @if (emailHref(); as href) {
                     <a [href]="href" class="flex items-center gap-3 text-white/90 hover:text-white transition-colors text-sm">
                      <mat-icon class="text-[18px]">mail</mat-icon>
                      {{ site.content().contact.email }}
                    </a>
                  }
                  @if (phoneHref(); as href) {
                     <a [href]="href" class="flex items-center gap-3 text-white/90 hover:text-white transition-colors text-sm">
                      <mat-icon class="text-[18px]">phone</mat-icon>
                      {{ site.content().contact.phone }}
                    </a>
                  }
                  @for (link of socialLinks(); track link.url) {
                    <a [href]="link.url"
                       target="_blank"
                       rel="noopener noreferrer"
                        class="flex items-center gap-3 text-white/90 hover:text-white transition-colors text-sm">
                      <mat-icon class="text-[18px]">{{ link.icon }}</mat-icon>
                      {{ link.label }}
                    </a>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class HistorySectionComponent {
  readonly site = inject(SiteService);

  /** Photograph for the home promo card, when the preset provides one. */
  readonly promoImage = computed(() =>
    this.site.features().promo ? (this.site.content().promo.image ?? null) : null,
  );

  /** Extra photographs shown inside the about panel. */
  readonly gallery = computed(() => this.site.content().about.gallery ?? []);

  /** The daily menu is a poster: the parent shell opens it full-screen. */
  openPromo(): void {
    if (this.promoImage()) {
      this.openMenu.emit();
      return;
    }
    this.setActiveBox.emit('about');
  }

  /** Responsive variants for the generated photographs. */
  readonly srcset = photoSrcset;
  readonly emailHref = computed(() => this.site.contactLink('email'));
  readonly phoneHref = computed(() => this.site.contactLink('phone'));
  /** Direct Google review link from the active location, when available. */
  readonly reviewsHref = computed(
    () => this.site.content().locations.find((location) => location.reviewsUrl)?.reviewsUrl ?? null,
  );

  readonly socialLinks = computed(() => {
    const contact = this.site.content().contact;
    const handle = (url: string): string => {
      const clean = url.replace(/\/$/, '');
      const last = clean.split('/').pop() ?? '';
      return last.startsWith('@') ? last : `@${last}`;
    };

    return [
      contact.instagram
        ? {
            label: `Instagram · ${handle(contact.instagram)}`,
            url: contact.instagram,
            icon: 'photo_camera',
          }
        : null,
      contact.tiktok
        ? {
            label: `TikTok · ${handle(contact.tiktok)}`,
            url: contact.tiktok,
            icon: 'music_note',
          }
        : null,
      contact.facebook
        ? {
            label: 'Facebook',
            url: contact.facebook,
            icon: 'public',
          }
        : null,
    ].filter(
      (link): link is { label: string; url: string; icon: string } => link !== null,
    );
  });

  activeBox = input<PanelId>(null);
  setActiveBox = output<PanelId>();
  openMenu = output<void>();
}
