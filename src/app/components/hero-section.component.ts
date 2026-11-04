import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { SiteService } from '../services/site.service';
import { logoSrcset } from '../shared/photo';

/**
 * Intro screen. The restaurant logo is the only element, so it leads the
 * experience instead of competing with copy or a flat black background.
 */
@Component({
  selector: 'app-hero-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <section
      class="absolute inset-0 w-full h-[100dvh] flex items-center justify-center overflow-hidden z-[50] bg-transparent transition-transform duration-500 ease-out"
      [class.-translate-y-full]="appMode() === 'catalog'"
      [attr.inert]="appMode() === 'catalog' ? '' : null"
      [attr.aria-hidden]="appMode() === 'catalog' ? 'true' : null"
      (touchstart)="heroTouchStart.emit($event)"
      (touchend)="heroTouchEnd.emit($event)">

      <button (click)="enterCatalog.emit()"
              [attr.aria-label]="site.content().hero.enterLabel"
              class="relative z-10 w-[min(92vw,42rem)] max-h-[84dvh] flex items-center justify-center transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white">
        <img [src]="site.heroImage()"
             [attr.srcset]="logoSet()"
             sizes="(min-width: 768px) 42rem, 92vw"
             alt="Donde Adri, bar restaurante"
             class="block max-w-full max-h-[84dvh] object-contain drop-shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
             fetchpriority="high"
             decoding="async" />
      </button>
    </section>
  `,
})
export class HeroSectionComponent {
  readonly site = inject(SiteService);
  readonly logoSet = computed(() => logoSrcset(this.site.heroImage()));

  appMode = input<'intro' | 'catalog'>('intro');
  heroTouchStart = output<TouchEvent>();
  heroTouchEnd = output<TouchEvent>();
  enterCatalog = output<void>();
}
