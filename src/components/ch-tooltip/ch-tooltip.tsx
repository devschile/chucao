import { Component, Element, forceUpdate, Host, Listen, Prop, State, h } from '@stencil/core';

import { placeOverlay, type ChOverlayPlacement } from '../../utils/overlay';

export type ChTooltipPlacement = ChOverlayPlacement;

let tooltipIds = 0;

/** Space between the trigger and the bubble, matching `--spacing-md`. */
const GAP = 8;

/**
 * Short help text shown on hover, on focus, and on tap for touch pointers —
 * a tap opens the bubble without preventing the click that activates the
 * trigger, and the next tap outside dismisses it.
 *
 * Both the trigger and the text come from the consumer's light DOM through
 * named slots. That is what makes the accessible association work: an
 * `aria-describedby` IDREF only resolves within a single tree, and slotted
 * nodes stay in the document tree even though they render inside the shadow
 * root. Keeping the text in the shadow root instead would need a reference
 * pointing into a shadow tree, which the platform does not allow — element
 * reflection only points outwards, and `referenceTarget` is not available yet.
 *
 * The trigger has to be a natively focusable element (`<button>`, `<a>`,
 * `<input>`). A chucao component such as `ch-button` will not be described,
 * because `aria-*` set on a custom element host does not reach the native
 * element inside it — see the discussion in issue #47.
 *
 * Positioning is measured, not purely CSS: `placement` is the preferred side,
 * and the bubble flips to the opposite side when the preferred one does not
 * fit, then shifts along the other axis to stay inside the viewport. It
 * re-measures on scroll, resize and visual-viewport changes, which is what
 * keeps it correct inside a scrolling modal or drawer and when a mobile
 * keyboard shrinks the visible area.
 *
 * The bubble is a `popover="manual"` element: while shown it sits in the top
 * layer, so ancestors with `overflow` cannot clip it and ancestors that
 * establish a containing block (`transform`, `filter`, `backdrop-filter`,
 * `contain`, `will-change`) cannot shift it. Being a manual popover it does
 * not light-dismiss or close on `Escape` — visibility stays driven entirely
 * by the hover/focus/touch state. On browsers without the Popover API the
 * bubble keeps its previous in-place rendering.
 */
@Component({
  tag: 'ch-tooltip',
  styleUrl: 'ch-tooltip.css',
  shadow: true,
})
export class ChTooltip {
  @Element() private el: HTMLElement;

  private readonly fallbackId = `ch-tooltip-${++tooltipIds}`;

  private bubbleEl?: HTMLElement;

  private probeEl?: HTMLElement;

  private cleanup?: () => void;

  /**
   * The side the bubble is placed on. It is a preference: when that side has no
   * room the bubble flips to the opposite one.
   */
  @Prop() placement: ChTooltipPlacement = 'top';

  // Hover, focus and touch are tracked apart so that none cancels another:
  // a pointer passing over and away must not hide a tooltip whose trigger
  // still holds keyboard focus, and a tap must not hide one that is hovered.
  @State() hovered = false;
  @State() focused = false;
  @State() tapped = false;
  @State() dismissed = false;

  /** The placement actually used, which may differ from the prop after a flip. */
  @State() resolvedPlacement?: ChTooltipPlacement;

  /** Offset applied to the bubble once it has been measured. */
  private offset?: { top: number; left: number };

  private get visible() {
    return (this.hovered || this.focused || this.tapped) && !this.dismissed;
  }

  componentDidLoad() {
    this.associate();
  }

  componentDidRender() {
    this.syncPopover();
  }

  connectedCallback() {
    this.watchViewport();
  }

  disconnectedCallback() {
    this.cleanup?.();
  }

  @Listen('mouseenter')
  handleMouseEnter() {
    this.hovered = true;
    this.dismissed = false;
    this.position();
  }

  @Listen('mouseleave')
  handleMouseLeave() {
    this.hovered = false;
  }

  @Listen('focusin')
  handleFocusIn() {
    this.focused = true;
    this.dismissed = false;
    this.position();
  }

  @Listen('focusout')
  handleFocusOut() {
    this.focused = false;
  }

  /**
   * Touch screens may never fire `mouseenter` or move DOM focus, which would
   * leave no visual way to read the help text. A tap therefore also opens the
   * bubble — the click that follows still activates the trigger, nothing is
   * prevented. Mouse and pen pointers are ignored so desktop behavior is
   * unchanged; on a real device this path is unverified (see #51).
   */
  @Listen('pointerup')
  handlePointerUp(event: PointerEvent) {
    if (event.pointerType !== 'touch') {
      return;
    }
    this.tapped = true;
    this.dismissed = false;
    this.position();
  }

  /**
   * A tap-opened bubble stays until the next tap lands outside the component.
   * Inside taps are ignored so tapping the trigger again does not flicker it
   * shut before the click lands.
   */
  @Listen('pointerdown', { target: 'document' })
  handleDocumentPointerDown(event: PointerEvent) {
    if (!this.tapped || this.el.contains(event.target as Node)) {
      return;
    }
    this.tapped = false;
  }

  /**
   * Listens on the document because a tooltip opened by hovering leaves focus
   * wherever it was, so a host-scoped handler would never see the key.
   *
   * `preventDefault()` dismisses only the innermost surface: the platform's
   * close request for an open native `<dialog>` is the default action of this
   * same keydown, so cancelling it keeps an enclosing `ch-modal` open. Proven
   * against a real `ch-modal` in `tests/browser/ch-tooltip.browser.spec.ts`.
   */
  @Listen('keydown', { target: 'document' })
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.visible && !event.defaultPrevented) {
      event.preventDefault();
      this.dismissed = true;
    }
  }

  /** Cheap guard so scroll frames do not measure while nothing is shown. */
  @Listen('scroll', { target: 'window', capture: true, passive: true })
  handleScroll() {
    if (this.visible && this.offset) {
      this.position();
    }
  }

  @Listen('resize', { target: 'window', passive: true })
  handleResize() {
    this.position();
  }

  private watchViewport() {
    if (typeof window === 'undefined') {
      return;
    }
    const viewport = window.visualViewport;
    if (!viewport || this.cleanup) {
      return;
    }
    const update = () => this.position();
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

  /**
   * Shows or hides the bubble's popover to match the component state. A closed
   * popover is `display: none`, so the bubble only has a box to measure after
   * `showPopover()` — the first `position()` therefore has to run here, after
   * the render that made it visible, rather than in the event handlers.
   */
  private syncPopover() {
    const bubble = this.bubbleEl as (HTMLElement & { showPopover?: () => void; hidePopover?: () => void }) | undefined;
    if (!bubble || typeof bubble.showPopover !== 'function' || typeof bubble.hidePopover !== 'function') {
      return;
    }
    const open = bubble.matches(':popover-open');
    if (this.visible) {
      if (!open) {
        bubble.showPopover();
        this.position();
      }
    } else if (open) {
      bubble.hidePopover();
    }
  }

  /**
   * Measures the anchor and the bubble and stores the offset that keeps the
   * bubble inside the viewport.
   *
   * While the popover is open the bubble renders in the top layer, where
   * `position: fixed` is always relative to the viewport: ancestor
   * `transform`/`filter`/`overflow` no longer apply, so the anchor and the
   * viewport rects feed `placeOverlay` directly. Without Popover API support
   * the bubble stays in place and `position: fixed` resolves against the
   * nearest ancestor that establishes a containing block; the probe — fixed
   * at that block's origin — converts both rects into the same space before
   * the maths run.
   */
  private position() {
    if (typeof window === 'undefined') {
      return;
    }
    const bubble = this.bubbleEl ?? (this.bubbleEl = this.el.shadowRoot?.querySelector<HTMLElement>('.bubble') ?? undefined);
    const probe = this.probeEl ?? (this.probeEl = this.el.shadowRoot?.querySelector<HTMLElement>('.probe') ?? undefined);
    if (!bubble || !probe || bubble.offsetWidth === 0) {
      return;
    }

    const anchorRect = (this.slotted('trigger') as HTMLElement | undefined)?.getBoundingClientRect?.();
    if (!anchorRect) {
      return;
    }

    const topLayer = typeof (bubble as { showPopover?: () => void }).showPopover === 'function';

    const probeRect = probe.getBoundingClientRect();
    const scaleX = probeRect.width || 1;
    const scaleY = probeRect.height || 1;
    const inContainingBlock = (rect: { top: number; left: number; width: number; height: number }) => ({
      top: (rect.top - probeRect.top) / scaleY,
      left: (rect.left - probeRect.left) / scaleX,
      width: rect.width / scaleX,
      height: rect.height / scaleY,
    });

    const toSpace = topLayer ? (rect: { top: number; left: number; width: number; height: number }) => rect : inContainingBlock;

    const surface = {
      width: bubble.offsetWidth + horizontalMargin(bubble),
      height: bubble.offsetHeight,
    };
    const viewport = window.visualViewport;

    const { placement, top, left } = placeOverlay({
      anchor: toSpace(anchorRect),
      surface,
      viewport: toSpace(
        viewport
          ? { top: viewport.offsetTop, left: viewport.offsetLeft, width: viewport.width, height: viewport.height }
          : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight },
      ),
      preferred: this.placement,
      gap: GAP,
    });

    const current = this.offset;
    const unchanged = current?.top === top && current?.left === left && this.resolvedPlacement === placement;
    this.resolvedPlacement = placement;
    this.offset = { top, left };
    if (!unchanged) {
      forceUpdate(this);
    }
  }

  /**
   * Points the trigger at the text with `aria-describedby`. Re-run on
   * `slotchange` because a framework re-render can replace the slotted nodes
   * and take the attributes with them.
   */
  private associate = () => {
    const trigger = this.slotted('trigger');
    const content = this.slotted('content');
    if (!trigger || !content) {
      return;
    }
    if (!content.id) {
      content.id = this.fallbackId;
    }
    content.setAttribute('role', 'tooltip');
    trigger.setAttribute('aria-describedby', content.id);
  };

  render() {
    const { offset } = this;

    return (
      <Host>
        <span class="anchor">
          <span class="probe" aria-hidden="true" ref={el => (this.probeEl = el)}></span>
          {/* Pre-measure render uses the preferred side so the bubble never
              jumps from the wrong edge on its first frame. */}
          <slot name="trigger" onSlotchange={this.associate}></slot>
          <span
            ref={el => {
              this.bubbleEl = el;
              // `manual`: the bubble must not light-dismiss or close on
              // Escape — show/hide is owned by the hover/focus/touch state.
              el?.setAttribute('popover', 'manual');
            }}
            style={{
              '--ch-tooltip-offset-top': offset ? `${offset.top}px` : null,
              '--ch-tooltip-offset-left': offset ? `${offset.left}px` : null,
            }}
            class={{
              'bubble': true,
              'bubble--positioned': Boolean(this.offset),
              [`bubble--${this.resolvedPlacement ?? this.placement}`]: true,
              'bubble--visible': this.visible,
            }}
          >
            <slot name="content" onSlotchange={this.associate}></slot>
          </span>
        </span>
      </Host>
    );
  }
}

function horizontalMargin(el: HTMLElement) {
  const style = getComputedStyle(el);
  return (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
}
