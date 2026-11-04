import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { SiteService } from '../services/site.service';

/**
 * Intro screen: the official restaurant logo is the only visible hero element.
 */
@Component({
  selector: 'app-hero-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <section
      class="absolute inset-0 w-full h-[100dvh] flex items-center justify-center overflow-hidden z-[50] bg-black transition-transform duration-1000 ease-in-out"
      [class.-translate-y-full]="appMode() === 'catalog'"
      [attr.inert]="appMode() === 'catalog' ? '' : null"
      [attr.aria-hidden]="appMode() === 'catalog' ? 'true' : null"
      (touchstart)="heroTouchStart.emit($event)"
      (touchend)="heroTouchEnd.emit($event)">

      <button (click)="enterCatalog.emit()"
              [attr.aria-label]="site.content().hero.enterLabel"
              class="relative z-10 w-[min(84vw,34rem)] max-h-[76dvh] flex items-center justify-center rounded-3xl transition-transform duration-500 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white">
        <img [src]="site.heroImage()" alt="Donde Adri, bar restaurante" class="block max-w-full max-h-[76dvh] object-contain" fetchpriority="high" />
      </button>
    </section>
  `,
})
export class HeroSectionComponent {
  readonly site = inject(SiteService);

  appMode = input<'intro' | 'catalog'>('intro');
  heroTouchStart = output<TouchEvent>();
  heroTouchEnd = output<TouchEvent>();
  enterCatalog = output<void>();
}
