import { Component, Element, Host, Prop, State, Watch, h } from '@stencil/core';

type AppBarSlot = 'brand' | 'nav' | 'actions';

const activeStickyBars = new Map<HTMLElement, number>();

function syncRootHeight(): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  if (!root) {
    return;
  }
  for (const bar of activeStickyBars.keys()) {
    if (bar.isConnected === false) {
      activeStickyBars.delete(bar);
    }
  }
  if (activeStickyBars.size === 0) {
    root.style.removeProperty('--ch-app-bar-height');
    return;
  }
  let latestHeight = 0;
  for (const height of activeStickyBars.values()) {
    latestHeight = height;
  }
  root.style.setProperty('--ch-app-bar-height', `${latestHeight}px`);
}

/**
 * Top-level application bar rendered as a semantic `<header>` landmark with
 * `brand`, `nav`, and `actions` slots.
 *
 * The bar owns no navigation state, routing, or built-in hamburger drawer; the
 * consumer slots the markup it needs. When `sticky` is enabled, the component
 * measures its rendered border-box height via `ResizeObserver` (falling back to
 * `getBoundingClientRect().height`) and publishes `--ch-app-bar-height` on the
 * host and on `document.documentElement` so sticky `ch-page-header` elements
 * offset beneath it automatically. Reference counting keeps the root variable
 * synchronized when multiple sticky bars coexist.
 *
 * Customize stacking order with `--ch-app-bar-z-index` (default `10`).
 *
 * ```html
 * <ch-app-bar label="Primary header">
 *   <a slot="brand" href="/">Chucao</a>
 *   <nav slot="nav" aria-label="Main">
 *     <a href="/docs">Docs</a>
 *   </nav>
 *   <a slot="actions" href="/login">Sign in</a>
 * </ch-app-bar>
 * ```
 *
 * @slot brand - Brand mark, wordmark, or home link aligned to the start.
 * @slot nav - Consumer-provided navigation markup in the middle region.
 * @slot actions - Trailing controls or links aligned to the end.
 */
@Component({
  tag: 'ch-app-bar',
  styleUrl: 'ch-app-bar.css',
  shadow: true,
})
export class ChAppBar {
  @Element() private el: HTMLElement;

  /** Pins the app bar to the top of its scroll container and publishes `--ch-app-bar-height` on `document.documentElement`. */
  @Prop({ reflect: true }) sticky = true;

  /** Applies a translucent blurred backdrop; automatically falls back to an opaque surface under `prefers-reduced-transparency: reduce`. */
  @Prop({ reflect: true }) blurred = true;

  /** Optional accessible name exposed as `aria-label` on the rendered `<header>` landmark. */
  @Prop() label?: string;

  @State() private hasBrand = false;
  @State() private hasNav = false;
  @State() private hasActions = false;

  private resizeObserver?: ResizeObserver;
  private isMounted = false;

  @Watch('sticky')
  handleStickyChange() {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !this.isMounted) {
      return;
    }
    this.publishHeight();
  }

  connectedCallback() {
    this.isMounted = true;
    this.syncSlotState();
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    this.setupObserver();
    this.publishHeight();
  }

  componentWillLoad() {
    this.syncSlotState();
  }

  componentDidLoad() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    this.setupObserver();
    this.publishHeight();
  }

  disconnectedCallback() {
    this.isMounted = false;
    this.teardownObserver();
    activeStickyBars.delete(this.el);
    syncRootHeight();
  }

  private setupObserver(): void {
    if (this.resizeObserver || typeof ResizeObserver === 'undefined') {
      return;
    }
    this.resizeObserver = new ResizeObserver(() => {
      this.publishHeight();
    });
    this.resizeObserver.observe(this.el);
  }

  private teardownObserver(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = undefined;
    }
  }

  private measureHeight(): number {
    if (typeof this.el.getBoundingClientRect !== 'function') {
      return 0;
    }
    const height = this.el.getBoundingClientRect().height;
    return Number.isFinite(height) ? height : 0;
  }

  private publishHeight(): void {
    if (!this.isMounted) {
      return;
    }
    const height = this.measureHeight();
    this.el.style.setProperty('--ch-app-bar-height', `${height}px`);
    if (this.sticky) {
      activeStickyBars.set(this.el, height);
    } else {
      activeStickyBars.delete(this.el);
    }
    syncRootHeight();
  }

  private hasSlottedElement(slotName: AppBarSlot, event?: Event): boolean {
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
    this.hasNav = this.hasSlottedElement('nav');
    this.hasActions = this.hasSlottedElement('actions');
  }

  private handleBrandSlotChange = (event: Event) => {
    this.hasBrand = this.hasSlottedElement('brand', event);
  };

  private handleNavSlotChange = (event: Event) => {
    this.hasNav = this.hasSlottedElement('nav', event);
  };

  private handleActionsSlotChange = (event: Event) => {
    this.hasActions = this.hasSlottedElement('actions', event);
  };

  render() {
    return (
      <Host>
        <header class="app-bar" aria-label={this.label || undefined}>
          <div class="app-bar-inner">
            <div class={{ 'app-bar-brand': true, 'app-bar-slot--empty': !this.hasBrand }}>
              <slot name="brand" onSlotchange={this.handleBrandSlotChange}></slot>
            </div>
            <div class={{ 'app-bar-nav': true, 'app-bar-slot--empty': !this.hasNav }}>
              <slot name="nav" onSlotchange={this.handleNavSlotChange}></slot>
            </div>
            <div class={{ 'app-bar-actions': true, 'app-bar-slot--empty': !this.hasActions }}>
              <slot name="actions" onSlotchange={this.handleActionsSlotChange}></slot>
            </div>
          </div>
        </header>
      </Host>
    );
  }
}
