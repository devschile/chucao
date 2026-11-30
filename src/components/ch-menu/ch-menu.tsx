import { Component, Element, Event, type EventEmitter, forceUpdate, Host, Listen, Prop, State, Watch, h } from '@stencil/core';

import { placeOverlay, type ChOverlayAlign, type ChOverlayPlacement } from '../../utils/overlay';

export type ChMenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

let menuIds = 0;

/** Space between the trigger and the panel. */
const GAP = 4;

const PLACEMENTS: Record<ChMenuPlacement, { preferred: ChOverlayPlacement; align: ChOverlayAlign }> = {
  'bottom-start': { preferred: 'bottom', align: 'start' },
  'bottom-end': { preferred: 'bottom', align: 'end' },
  'top-start': { preferred: 'top', align: 'start' },
  'top-end': { preferred: 'top', align: 'end' },
};

/**
 * A menu button: a trigger slot plus a panel of items.
 *
 * Follows the APG menu-button pattern. The trigger comes from the
 * `trigger` slot and gets `aria-haspopup="menu"`, `aria-expanded` and
 * `aria-controls` wired automatically. The default slot is the panel
 * content — put focusable items there (`<button>`, `<a href>`, `ch-button`,
 * …); elements without a `role` are marked `role="menuitem"` for you, and
 * items should be direct children so arrow-key navigation can find them.
 *
 * The panel is always rendered but `visibility: hidden` while closed, so
 * slotted items never leak into the page flow. It is positioned with the
 * same measured-offset + hidden-probe technique as `ch-tooltip`, so it
 * survives transformed/filtered ancestors, flips when the preferred side
 * does not fit, and shifts back inside the viewport.
 *
 * Keyboard: ArrowDown/ArrowUp open and move focus, arrows cycle while open,
 * Home/End jump, Escape closes and returns focus to the trigger, Tab closes.
 * A click on an item closes the menu; a click outside closes it too.
 */
@Component({
  tag: 'ch-menu',
  styleUrl: 'ch-menu.css',
  shadow: true,
})
export class ChMenu {
  @Element() private el: HTMLElement;

  private readonly menuId = `ch-menu-${++menuIds}`;

  private panelEl?: HTMLElement;

  private probeEl?: HTMLElement;

  private triggerEl?: HTMLElement;

  private cleanup?: () => void;

  /** Offset applied to the panel once it has been measured. */
  private offset?: { top: number; left: number };

  /** Which item to focus once the panel has rendered after opening. */
  private pendingFocus: number | 'last' | null = null;

  /**
   * Which corner/side the panel prefers. It is a preference: the panel flips
   * to the opposite side when the preferred one does not fit.
   */
  @Prop() placement: ChMenuPlacement = 'bottom-start';

  /** Whether the menu is open. Kept in sync when it is dismissed. */
  @Prop({ mutable: true }) open = false;

  /** Emitted whenever the menu opens. */
  @Event() chOpen: EventEmitter<void>;

  /** Emitted whenever the menu closes. */
  @Event() chClose: EventEmitter<void>;

  @State() private resolvedPlacement?: ChOverlayPlacement;

  /**
   * Whether the client has mounted. `associate` writes to a slotted node, and
   * during hydration the framework has not produced those children yet, so it
   * waits for `componentDidLoad` (already the eager first call below).
   */
  private mounted = false;

  componentDidLoad() {
    this.mounted = true;
    this.watchViewport();
    // slotchange does not fire for the initial assignment in every
    // environment, so wire the trigger and decorate items eagerly too.
    this.associate();
    this.decorateItems();
    if (this.open) {
      this.onOpened();
      this.focusPendingItem();
    }
  }

  componentDidRender() {
    this.focusPendingItem();
  }

  disconnectedCallback() {
    this.cleanup?.();
  }

  @Watch('open')
  handleOpenChange(open: boolean) {
    if (open) {
      this.onOpened();
      return;
    }
    this.chClose.emit();
    this.offset = undefined;
    this.associate();
  }

  private onOpened() {
    this.chOpen.emit();
    this.associate();
    this.pendingFocus ??= 0;
    // The panel needs a layout pass before it can be measured; focusing
    // waits for componentDidRender because visibility:hidden cannot take
    // focus and the open class only lands with the render.
    requestAnimationFrame(() => this.position());
  }

  private focusPendingItem() {
    if (!this.open || this.pendingFocus === null) {
      return;
    }
    const items = this.items();
    const index = this.pendingFocus === 'last' ? items.length - 1 : this.pendingFocus;
    this.pendingFocus = null;
    items[Math.max(0, index)]?.focus();
  }

  private toggle() {
    this.open = !this.open;
  }

  private close(refocusTrigger = false) {
    this.open = false;
    if (refocusTrigger) {
      this.triggerEl?.focus();
    }
  }

  /**
   * One document-level click handler sorts out every case: outside closes,
   * a click on the panel (an item) closes, and a click on the trigger
   * toggles. `composedPath` is not reliable in mock-doc, so containment is
   * checked against the trigger element directly — slotted items are light
   * DOM and never contain it.
   */
  @Listen('click', { target: 'document' })
  handleDocumentClick(event: MouseEvent) {
    const target = event.target as Node | null;
    const inside = target != null && (target === this.el || this.el.contains(target));

    if (!inside) {
      if (this.open) {
        this.close();
      }
      return;
    }

    const trigger = this.triggerEl;
    const onTrigger = trigger != null && (target === trigger || trigger.contains(target));
    if (onTrigger) {
      this.toggle();
      return;
    }

    // Inside the host but not on the trigger: the panel or an item.
    if (this.open) {
      this.close();
    }
  }

  /**
   * Escape is handled at the document so it works wherever focus landed;
   * `preventDefault` keeps an enclosing `ch-modal` open, the same contract
   * `ch-tooltip` follows. Arrow keys only act while focus is inside the menu.
   */
  @Listen('keydown', { target: 'document' })
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.open && !event.defaultPrevented) {
      event.preventDefault();
      this.close(true);
      return;
    }
    if (!this.open && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    const target = event.target as Node | null;
    const inside = target != null && (target === this.el || this.el.contains(target) || this.panelEl?.contains(target));
    if (!inside) {
      return;
    }

    if (!this.open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      this.pendingFocus = event.key === 'ArrowUp' ? 'last' : 0;
      this.open = true;
      return;
    }

    const items = this.items();
    if (items.length === 0) {
      return;
    }
    const current = items.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        items[(current + 1 + items.length) % items.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[(current - 1 + items.length) % items.length]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  /** Cheap guard so scroll frames do not measure while the menu is closed. */
  @Listen('scroll', { target: 'window', capture: true, passive: true })
  handleScroll() {
    if (this.open) {
      this.position();
    }
  }

  @Listen('resize', { target: 'window', passive: true })
  handleResize() {
    if (this.open) {
      this.position();
    }
  }

  private watchViewport() {
    if (typeof window === 'undefined') {
      return;
    }
    const viewport = window.visualViewport;
    if (!viewport || this.cleanup) {
      return;
    }
    const update = () => this.open && this.position();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    this.cleanup = () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }

  private slotted(name: string) {
    return Array.from(this.el.children).find(child => child.getAttribute('slot') === name);
  }

  /** Focusable menu items: decorated descendants that can actually take focus. */
  private items() {
    return Array.from(this.el.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter(item => item.matches('a[href], button, input, select, textarea, [tabindex]'));
  }

  /**
   * Points the trigger at the panel and keeps `aria-expanded` in sync. Runs
   * on `slotchange` because a framework re-render can replace the slotted
   * node, and on every open change.
   *
   * `associate` writes to a slotted node, so it waits for the DOM to be there:
   * during SSR the children do not exist, and on the client's first paint the
   * framework has not hydrated them yet, so writing would make the server and
   * client markup differ. `componentDidLoad` makes the first call.
   */
  private associate = () => {
    if (typeof window === 'undefined' || !this.mounted) {
      return;
    }
    const trigger = this.slotted('trigger') as HTMLElement | undefined;
    this.triggerEl = trigger;
    if (!trigger) {
      return;
    }
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', String(this.open));
    if (this.open) {
      trigger.setAttribute('aria-controls', this.menuId);
    } else {
      trigger.removeAttribute('aria-controls');
    }
  };

  /**
   * Marks default-slot items as `menuitem` unless the consumer already gave
   * them a role. Children are read off the host rather than through
   * `assignedElements()` so it works in every DOM implementation; runs on
   * `slotchange` too so late-added items are covered.
   */
  private decorateItems = () => {
    for (const child of Array.from(this.el.children)) {
      if (child.getAttribute('slot') === 'trigger') {
        continue;
      }
      if (!child.hasAttribute('role')) {
        child.setAttribute('role', 'menuitem');
      }
    }
  };

  /**
   * Measures the trigger and the panel and stores the offset that keeps the
   * panel inside the viewport. Same technique as `ch-tooltip`: the probe is
   * fixed at the containing block's origin, so anchor and viewport are
   * converted into that same space before `placeOverlay` does its maths.
   */
  private position() {
    if (typeof window === 'undefined') {
      return;
    }
    const panel = this.panelEl ?? (this.panelEl = this.el.shadowRoot?.querySelector<HTMLElement>('.panel') ?? undefined);
    const probe = this.probeEl ?? (this.probeEl = this.el.shadowRoot?.querySelector<HTMLElement>('.probe') ?? undefined);
    const trigger = this.triggerEl;
    if (!panel || !probe || !trigger || panel.offsetWidth === 0) {
      return;
    }

    const anchorRect = trigger.getBoundingClientRect();
    const probeRect = probe.getBoundingClientRect();
    const scaleX = probeRect.width || 1;
    const scaleY = probeRect.height || 1;
    const inContainingBlock = (rect: { top: number; left: number; width: number; height: number }) => ({
      top: (rect.top - probeRect.top) / scaleY,
      left: (rect.left - probeRect.left) / scaleX,
      width: rect.width / scaleX,
      height: rect.height / scaleY,
    });

    const { preferred, align } = PLACEMENTS[this.placement];
    const viewport = window.visualViewport;

    const { placement, top, left } = placeOverlay({
      anchor: inContainingBlock(anchorRect),
      surface: { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport: inContainingBlock(
        viewport
          ? { top: viewport.offsetTop, left: viewport.offsetLeft, width: viewport.width, height: viewport.height }
          : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight },
      ),
      preferred,
      gap: GAP,
      align,
    });

    const current = this.offset;
    const unchanged = current?.top === top && current?.left === left && this.resolvedPlacement === placement;
    this.resolvedPlacement = placement;
    this.offset = { top, left };
    if (!unchanged) {
      forceUpdate(this);
    }
  }

  render() {
    const { offset } = this;

    return (
      <Host>
        <span class="anchor">
          <span class="probe" aria-hidden="true" ref={el => (this.probeEl = el)}></span>
          <slot name="trigger" onSlotchange={this.associate}></slot>
          <div
            ref={el => (this.panelEl = el)}
            id={this.menuId}
            role="menu"
            class={{
              'panel': true,
              'panel--open': this.open,
              'panel--positioned': Boolean(this.offset),
            }}
            style={{
              '--ch-menu-offset-top': offset ? `${offset.top}px` : null,
              '--ch-menu-offset-left': offset ? `${offset.left}px` : null,
            }}
          >
            <slot onSlotchange={this.decorateItems}></slot>
          </div>
        </span>
      </Host>
    );
  }
}
