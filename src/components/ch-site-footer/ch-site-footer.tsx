import { Component, Element, Host, Prop, State, Watch, h } from '@stencil/core';

type SiteFooterSlot = 'brand' | 'links' | 'legal';

const MIN_COLUMNS = 1;
const MAX_COLUMNS = 6;

function clampColumns(value: number): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return MIN_COLUMNS;
  }
  return Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, Math.trunc(numeric)));
}

/**
 * Site-level footer rendered as a semantic `<footer>` landmark with `brand`,
 * `links`, and `legal` slots.
 *
 * The footer renders only consumer-slotted content with no hardcoded links,
 * copy, or current-year prop. The `links` slot arranges direct children in a
 * responsive grid controlled by `columns` (clamped to `1`…`6` and exposed as
 * `--ch-site-footer-columns`), stacking to a single column at `48rem` and
 * below.
 *
 * ```html
 * <ch-site-footer columns="3" label="Site footer">
 *   <div slot="brand">
 *     <strong>Chucao</strong>
 *     <p>devsChile design system</p>
 *   </div>
 *   <nav slot="links" aria-label="Library">
 *     <a href="/components">Components</a>
 *   </nav>
 *   <p slot="legal">MIT License</p>
 * </ch-site-footer>
 * ```
 *
 * @slot brand - Wordmark, emblem, or short tagline shown above the links.
 * @slot links - One or more navigation columns or inline link rows arranged in a responsive grid.
 * @slot legal - Copyright notice, license, or contact details separated from upper regions.
 */
@Component({
  tag: 'ch-site-footer',
  styleUrl: 'ch-site-footer.css',
  shadow: true,
})
export class ChSiteFooter {
  @Element() private el: HTMLElement;

  /** Number of grid columns for the `links` slot on wide viewports, clamped to integers between `1` and `6`. */
  @Prop() columns = 1;

  /** Optional accessible name exposed as `aria-label` on the rendered `<footer>` landmark. */
  @Prop() label?: string;

  @State() private hasBrand = false;
  @State() private hasLinks = false;
  @State() private hasLegal = false;

  @Watch('columns')
  handleColumnsChange() {
    this.applyColumns();
  }

  connectedCallback() {
    this.syncSlotState();
  }

  componentWillLoad() {
    this.applyColumns();
    this.syncSlotState();
  }

  componentDidUpdate() {
    this.applyColumns();
  }

  private applyColumns(): void {
    this.el.style.setProperty('--ch-site-footer-columns', String(clampColumns(this.columns)));
  }

  private hasSlottedElement(slotName: SiteFooterSlot, event?: Event): boolean {
    const slot = event?.target as HTMLSlotElement | null | undefined;
    if (slot && typeof slot.assignedNodes === 'function') {
      return slot.assignedNodes({ flatten: true }).some(node => node.nodeType === 1);
    }
    const children = this.el.children;
    if (!children) {
      return false;
    }
    return Array.from(children).some(child => child.getAttribute('slot') === slotName);
  }

  private syncSlotState(): void {
    this.hasBrand = this.hasSlottedElement('brand');
    this.hasLinks = this.hasSlottedElement('links');
    this.hasLegal = this.hasSlottedElement('legal');
  }

  private handleBrandSlotChange = (event: Event) => {
    this.hasBrand = this.hasSlottedElement('brand', event);
  };

  private handleLinksSlotChange = (event: Event) => {
    this.hasLinks = this.hasSlottedElement('links', event);
  };

  private handleLegalSlotChange = (event: Event) => {
    this.hasLegal = this.hasSlottedElement('legal', event);
  };

  render() {
    const legalSeparated = this.hasBrand || this.hasLinks;

    return (
      <Host>
        <footer class="footer" aria-label={this.label || undefined}>
          <div class="footer-inner">
            <div class={{ 'footer-brand': true, 'footer-slot--empty': !this.hasBrand }}>
              <slot name="brand" onSlotchange={this.handleBrandSlotChange}></slot>
            </div>
            <div class={{ 'footer-links': true, 'footer-slot--empty': !this.hasLinks }}>
              <slot name="links" onSlotchange={this.handleLinksSlotChange}></slot>
            </div>
            <div class={{ 'footer-legal': true, 'footer-legal--separated': legalSeparated, 'footer-slot--empty': !this.hasLegal }}>
              <slot name="legal" onSlotchange={this.handleLegalSlotChange}></slot>
            </div>
          </div>
        </footer>
      </Host>
    );
  }
}
