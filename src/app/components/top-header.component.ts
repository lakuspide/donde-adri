import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { SiteService } from '../services/site.service';
import { logoSrcset } from '../shared/photo';

/** Logo-only header. It doubles as the way back to the catalog home. */
@Component({
  selector: 'app-top-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  template: `
    <div class="w-full max-w-md mx-auto px-4 z-[200] relative pointer-events-auto transition-[padding,margin] duration-200"
         [class.mt-1]="!compact()" [class.mb-1]="!compact()"
         [class.mt-0]="compact()" [class.mb-0]="compact()" [class.px-3]="compact()">
      <button (click)="resetView.emit()" aria-label="Volver al inicio del catálogo"
              class="flex w-full items-center justify-center bg-transparent transition-transform duration-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              [class.h-20]="!compact()" [class.h-12]="compact()">
        <img [src]="site.heroImage()"
             [attr.srcset]="logoSet()"
             sizes="96px"
             alt="Donde Adri"
             class="object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition-[height] duration-200"
             [class.h-20]="!compact()" [class.h-12]="compact()"
             decoding="async" />
      </button>
    </div>
  `,
})
export class TopHeaderComponent {
  readonly site = inject(SiteService);
  readonly logoSet = computed(() => logoSrcset(this.site.heroImage()));
  compact = input(false);
  resetView = output<void>();
}
