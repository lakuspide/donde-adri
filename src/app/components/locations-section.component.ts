import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelId } from '../models/panel';
import { SiteService } from '../services/site.service';
import { IconComponent } from '../shared/icon.component';
import type { SiteLocation } from '../../site/site.types';

/**
 * Store / office directory.
 *
 * The list comes from the active preset, so a project can ship one studio, four
 * shops or no directory at all (`features.locations = false` hides this
 * component in the shell).
 */
@Component({
  selector: 'app-locations-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  imports: [CommonModule, IconComponent],
  template: `
    <div class="w-full max-w-md mx-auto mt-4 mb-4 px-4 transition-all duration-500" [class.flex-1]="detailOpen()">
      @if (activeBox() === null) {
        <div class="grid grid-cols-2 gap-3">
          @for (location of locations(); track location.id; let first = $first) {
            <article class="min-h-44 rounded-2xl border border-white/35 bg-transparent p-3 flex flex-col items-center text-center font-card">
              <mat-icon class="text-white/90 drop-shadow-md">location_on</mat-icon>
              <span class="mt-1 text-sm text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{{ location.name }}</span>
              <span class="mt-1 text-xs leading-snug text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{{ location.address }}</span>
              <div class="mt-auto w-full pt-3 flex flex-col gap-1.5">
                <a [href]="mapsHref(location)" target="_blank" rel="noopener noreferrer"
                   [attr.aria-label]="'Cómo llegar a ' + location.name + ' en Google Maps'"
                   class="rounded-full bg-[var(--color-accent)] px-3 py-2 text-xs text-[var(--color-on-accent)] hover:brightness-110 transition-all">
                  Cómo llegar
                </a>
                <button type="button" (click)="setActiveBox.emit(location.id)"
                        class="rounded-full border border-white/35 bg-black/15 px-3 py-2 text-xs text-white hover:bg-black/30 transition-colors">
                  Horario y contacto
                </button>
              </div>
            </article>

            @if (first) {
              <article class="min-h-44 rounded-2xl border border-white/35 bg-transparent p-3 flex flex-col items-center text-center font-card">
                <span class="mt-1 text-base text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">Sobre nosotros</span>
                <p class="mt-2 text-xs leading-snug text-white/90 line-clamp-3 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  {{ site.content().about.lead }}
                </p>
                <div class="mt-auto w-full pt-3 flex flex-col gap-1.5">
                  <button type="button" (click)="setActiveBox.emit('about')"
                          class="rounded-full border border-white/35 bg-black/15 px-3 py-2 text-xs text-white hover:bg-black/30 transition-colors">
                    Conócenos
                  </button>
                  @if (location.reviewsUrl) {
                    <a [href]="location.reviewsUrl" target="_blank" rel="noopener noreferrer"
                       class="rounded-full bg-[var(--color-accent)] px-3 py-2 text-xs text-[var(--color-on-accent)] hover:brightness-110 transition-all">
                      Deja una reseña
                    </a>
                  }
                </div>
              </article>
            }
          }
        </div>
      } @else if (selectedLocation(); as location) {
        <div class="fixed inset-0 z-[150] bg-black/25 backdrop-blur-sm overflow-y-auto pt-20 pb-8 px-4 animate-slide-up flex flex-col items-center">
          <button (click)="setActiveBox.emit(null)"
                  [attr.aria-label]="'Cerrar ' + location.name"
                  class="fixed top-4 left-4 z-[200] w-10 h-10 rounded-full bg-black/30 border border-white/30 flex items-center justify-center text-white hover:bg-black/45 transition-colors shadow-lg">
            <mat-icon>close</mat-icon>
          </button>
          <div class="w-full max-w-md bg-black/25 backdrop-blur-md border border-white/30 rounded-3xl p-5 shadow-xl mt-8 font-card">
            <h2 class="font-montserrat text-2xl text-white mb-5 text-center">{{ location.name }}</h2>
            <div class="flex flex-col gap-4 text-left">
              <div class="flex items-center gap-4 p-3 bg-black/20 rounded-2xl border border-white/20">
                <mat-icon class="text-[var(--text-muted)]">location_on</mat-icon>
                <div>
                  <p class="text-white font-bold">{{ location.address }}</p>
                  <p class="text-white/75 text-sm">{{ location.area }}</p>
                </div>
              </div>
              <a [href]="mapsHref(location)" target="_blank" rel="noopener noreferrer"
                 class="flex items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-center text-[var(--color-on-accent)] hover:brightness-110 transition-all">
                <mat-icon>map</mat-icon>
                Abrir en Google Maps
              </a>
              @if (location.reviewsUrl) {
                <a [href]="location.reviewsUrl" target="_blank" rel="noopener noreferrer"
                   class="flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-center text-white hover:bg-white/20 transition-all">
                  <mat-icon class="text-[#FCD116]">star</mat-icon>
                  Déjanos una reseña en Google
                </a>
              }
              <div class="flex items-center gap-4 p-3 bg-black/20 rounded-2xl border border-white/20">
                <mat-icon class="text-[var(--text-muted)]">phone</mat-icon>
                <p class="text-white">{{ location.phone }}</p>
              </div>
              <div class="flex items-center gap-4 p-3 bg-black/20 rounded-2xl border border-white/20">
                <mat-icon class="text-[var(--text-muted)]">schedule</mat-icon>
                <div>
                  <p class="text-white">{{ location.hoursLabel ?? 'Horario' }}</p>
                  <p class="text-white/75 text-sm">{{ location.hours }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class LocationsSectionComponent {
  readonly site = inject(SiteService);

  activeBox = input<PanelId>(null);
  setActiveBox = output<PanelId>();

  readonly locations = computed(() => this.site.content().locations);
  readonly selectedLocation = computed(() =>
    this.locations().find((location) => location.id === this.activeBox()),
  );

  /** True while one of the store details is open (keeps the layout stable). */
  readonly detailOpen = computed(() => this.selectedLocation() !== undefined);

  mapsHref(location: SiteLocation): string {
    if (location.mapsUrl) return location.mapsUrl;
    const query = [location.name, location.address, location.area].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
}
