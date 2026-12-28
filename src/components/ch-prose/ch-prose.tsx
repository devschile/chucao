import { Component, Host, Prop, h } from '@stencil/core';

export type ChProseMeasure = 'narrow' | 'default' | 'wide';
export type ChProseTone = 'default' | 'muted';

const MEASURES = new Set<string>(['narrow', 'default', 'wide']);
const TONES = new Set<string>(['default', 'muted']);

/**
 * Light-DOM typographic container for rendered Markdown, editorial copy, and legal HTML.
 *
 * Uses `shadow: false` so nested descendants (`h1`–`h4`, `p`, lists, `blockquote`,
 * inline `code`, `pre`, `hr`, `a`, `table`) can be styled directly with Chucao tokens,
 * since `::slotted()` cannot reach past top-level slotted elements. All selectors in
 * `ch-prose.css` are scoped under the `ch-prose` tag.
 *
 * It applies typography only: it adds no JavaScript behavior and never inserts headings.
 *
 * @slot - Semantic HTML prose content (`h1`–`h4`, `p`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `hr`, `a`, `table`).
 *
 * ```html
 * <ch-prose measure="default">
 *   <h1>Título</h1>
 *   <p>Texto con un <a href="/docs">enlace</a> y <code>código</code> en línea.</p>
 * </ch-prose>
 * ```
 */
@Component({
  tag: 'ch-prose',
  styleUrl: 'ch-prose.css',
  shadow: false,
})
export class ChProse {
  /** Line length cap: `narrow` (45ch), `default` (65ch), or `wide` (80ch). */
  @Prop({ reflect: true }) measure: ChProseMeasure = 'default';

  /** Text tone: `default` (primary text) or `muted` (secondary text). */
  @Prop({ reflect: true }) tone: ChProseTone = 'default';

  render() {
    const resolvedMeasure = MEASURES.has(this.measure) ? this.measure : 'default';
    const resolvedTone = TONES.has(this.tone) ? this.tone : 'default';

    return (
      <Host
        class={{
          'ch-prose': true,
          [`ch-prose--${resolvedMeasure}`]: true,
          'ch-prose--muted': resolvedTone === 'muted',
        }}
      >
        <slot />
      </Host>
    );
  }
}
