import { Component, computed, input, output, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelId } from '../models/panel';
import { SiteService } from '../services/site.service';
import { IconComponent } from '../shared/icon.component';

/**
 * Legal terms panel; copy and section list come from the active preset.
 *
 * The sections are laid out as a sticky stack: each card pins below the close
 * button and the next one slides over it, so the legal text reads as a pile of
 * sheets instead of one long column. It is the only panel with that treatment.
 */
@Component({
  selector: 'app-terms-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  imports: [CommonModule, IconComponent],
  template: `
    <div class="w-full max-w-md mx-auto mt-4 mb-12 px-4 transition-all duration-500" [class.flex-1]="activeBox() === 'terms'">
      @if (activeBox() === null) {
        <button (click)="setActiveBox.emit('terms')" class="w-full border border-white/35 rounded-2xl py-4 px-6 bg-transparent transition-colors flex items-center justify-between group shadow-lg relative overflow-hidden font-card">
          <div class="flex items-center gap-3 relative">
            <mat-icon class="text-white/80 text-[18px] group-hover:text-white transition-colors">description</mat-icon>
            <span class="text-white/90 font-montserrat text-xs group-hover:text-white transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{{ site.content().terms.title }}</span>
          </div>
          <mat-icon class="text-white/70 text-[18px] group-hover:text-white transition-colors relative">chevron_right</mat-icon>
        </button>
      } @else {
        <div class="fixed inset-0 z-[150] bg-black/25 backdrop-blur-sm">
          <!-- The close button stays outside the animated scroller: a transform
               on an ancestor would pin fixed children to the scrolling box. -->
          <button (click)="setActiveBox.emit(null)"
                  aria-label="Cerrar el panel de aviso legal"
                  class="absolute top-4 right-4 z-[200] w-10 h-10 rounded-full bg-black/40 border border-white/30 flex items-center justify-center text-white hover:bg-black/60 transition-colors shadow-lg">
            <mat-icon>close</mat-icon>
          </button>

          <div class="absolute inset-0 overflow-y-auto overscroll-contain touch-pan-y animate-slide-up">
          <div class="w-full max-w-md mx-auto px-4 pt-20 pb-10">
            <header class="mb-6 pr-2">
              <p class="text-white/60 font-montserrat text-[10px] uppercase tracking-[0.18em] mb-2">
                {{ site.identity().shortName }} · Legal
              </p>
              <h2 class="font-montserrat text-2xl text-white drop-shadow-md">{{ site.content().terms.title }}</h2>
              <p class="text-white/75 text-sm leading-relaxed mt-3">{{ site.content().terms.intro }}</p>
            </header>

            <!-- Sticky stack: card i pins a little lower than card i-1, so the
                 next sheet overlaps the previous one while scrolling. -->
            <ol class="relative flex flex-col gap-4">
              @for (section of site.content().terms.sections; track section.heading; let i = $index) {
                <li class="sticky" [style.top.px]="stackTop(i)">
                  <article class="terms-sheet relative rounded-[1.75rem] border border-white/20 bg-black/35 backdrop-blur-md shadow-2xl overflow-hidden flex flex-col" [style.minHeight]="sheetMinHeight()">
                    <span aria-hidden="true"
                          class="pointer-events-none absolute -right-3 bottom-6 font-montserrat font-black leading-none text-[10rem] text-[var(--color-accent)] opacity-[0.12] select-none">
                      {{ i + 1 }}
                    </span>
                    <div class="relative flex items-center gap-3 px-6 py-4 border-b border-white/20 bg-black/20">
                      <span class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold text-white bg-white/10 border border-white/20">
                        {{ i + 1 }}
                      </span>
                      <h3 class="text-white font-bold text-sm tracking-wide">{{ section.heading }}</h3>
                    </div>
                    <p class="relative px-6 pt-5 pb-4 text-white/85 font-light text-[13.5px] leading-[1.85]">{{ section.body }}</p>
                    <div class="relative mt-auto px-6 pb-5 flex items-center justify-between text-[10px] font-mono text-white/60">
                      <span class="uppercase tracking-[0.18em]">Sección {{ i + 1 }} / {{ site.content().terms.sections.length }}</span>
                      <span class="w-8 h-px bg-white/30"></span>
                    </div>
                  </article>
                </li>
              }
            </ol>

            <p class="mt-5 text-white/60 text-[11px] text-center">{{ site.content().terms.updated }}</p>
          </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TermsSectionComponent {
  readonly site = inject(SiteService);

  activeBox = input<PanelId>(null);
  setActiveBox = output<PanelId>();

  /** Close button sits at 96–144 px; each sheet pins a header below the last. */
  stackTop(index: number): number {
    return 152 + index * 56;
  }

  /**
   * Tall enough for the deck to close cleanly, but never taller than the space
   * the last sheet can actually reach: the panel keeps 80 px of chrome below
   * the list (footer line plus padding), so a sheet can pin at most at
   * `100dvh - 80 - stackTop(last)`. On short phones the cards shrink instead
   * of piling up past their own headers.
   */
  readonly sheetMinHeight = computed(() => {
    const count = this.site.content().terms.sections.length;
    const chrome = 80 + this.stackTop(Math.max(count - 1, 0));
    return `min(50vh, calc(100dvh - ${chrome}px))`;
  });
}
