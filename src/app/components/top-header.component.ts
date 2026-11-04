import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { SiteService } from '../services/site.service';

/** Fixed header: navigation trigger and logo home button. */
@Component({
  selector: 'app-top-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <div class="w-full max-w-md mx-auto px-4 mt-2 mb-2 z-[200] relative pointer-events-auto">
      <div class="flex items-center gap-4">

        <!-- Navigation (left) -->
        <button (click)="openSidebar.emit()" aria-label="Abrir navegación"
                class="w-[54px] h-[54px] shrink-0 rounded-2xl bg-[var(--bg-surface)]/80 border border-[var(--border-main)] flex flex-col items-center justify-center gap-[5px] hover:bg-[var(--bg-hover)] transition-colors backdrop-blur-md shadow-lg pointer-events-auto">
          <div class="w-6 h-[2px] bg-[var(--text-muted)] rounded-full"></div>
          <div class="w-6 h-[2px] bg-[var(--text-muted)] rounded-full"></div>
          <div class="w-6 h-[2px] bg-[var(--text-muted)] rounded-full"></div>
        </button>

        <!-- Brand (middle): use the official logo instead of repeating the name as text. -->
        <button (click)="resetView.emit()" aria-label="Volver al inicio del catálogo"
                class="flex-1 h-[54px] bg-black border border-[var(--border-main)] rounded-2xl px-5 hover:border-[var(--accent-light)] transition-colors flex items-center justify-center shadow-lg pointer-events-auto overflow-hidden relative">
          <img [src]="site.heroImage()" alt="Donde Adri" class="h-[54px] w-[92px] max-w-full object-contain" />
        </button>

      </div>
    </div>
  `,
})
export class TopHeaderComponent {
  readonly site = inject(SiteService);
  resetView = output<void>();
  openSidebar = output<void>();
}
