import { Component, Element, Event, type EventEmitter, forceUpdate, Host, Listen, Prop, State, Watch, h } from '@stencil/core';

import { warnMissingName } from '../../utils/accessibility';
import { placeOverlay, type ChOverlayPlacement } from '../../utils/overlay';

export type ChPopoverPlacement = 'top' | 'bottom' | 'start' | 'end';

export type ChPopoverTrigger = 'click' | 'hover';

let popoverIds = 0;

const GAP = 8;

const HOVER_CLOSE_DELAY = 120;

/**
 * Non-modal floating panel anchored to a trigger element for interactive content.
 *
 * Uses `popover="manual"` to render in the browser's top layer so ancestors
 * with `overflow: hidden` cannot clip it and it paints above enclosing
 * `ch-modal` and `ch-drawer` surfaces. Positioning is measured with
 * `placeOverlay`, flipping to the opposite side when the preferred edge does
 * not fit and shifting along the cross axis to stay inside the viewport.
 *
 * In `click` mode the trigger toggles the panel, clicks inside the panel leave
 * it open, and outside clicks close it. In `hover` mode pointer entry opens it
 * immediately, leaving starts a short grace timer so the pointer can cross to
 * the panel, focus opens and closes it, and touch taps toggle it so content is
 * never hover-only. `Escape` closes the panel, calls `preventDefault()` so an
 * enclosing `ch-modal` stays open, and returns focus to the trigger. Focus is
 * intentionally left on the trigger when opening so `Tab` flows into the panel.
 *
 * @slot - Default slot for interactive content inside the panel.
 * @slot trigger - Trigger element that opens the panel.
 */
@Component({
  tag: 'ch-popover',
  styleUrl: 'ch-popover.css',
  shadow: true,
})
export class ChPopover {
  @Element() private el: HTMLElement;

  private readonly instanceId = ++popoverIds;

  private readonly panelId = `ch-popover-${this.instanceId}`;

  private readonly contentFallbackId = `ch-popover-content-${this.instanceId}`;

  private panelEl?: HTMLElement;

  private probeEl?: HTMLElement;

  private triggerEl?: HTMLElement;

  private cleanup?: () => void;

  private closeTimer?: ReturnType<typeof setTimeout>;

  private offset?: { top: number; left: number };

  private mounted = false;

  private lastOpen = false;

  private needsPosition = false;

  private suppressFocusOpen = false;

  /** Whether the popover panel is currently open. Kept in sync when dismissed. */
  @Prop({ mutable: true, reflect: true }) open = false;

  /**
   * Preferred side for the panel relative to the trigger. `start` and `end`
   * follow the computed text direction. Flips when the preferred side lacks room.
   */
  @Prop() placement: ChPopoverPlacement = 'bottom';

  /** Accessible name for the popover dialog panel, applied as `aria-label`. */
  @Prop() label?: string;

  /** How the trigger opens and closes the popover: on click or on hover/focus/tap. */
  @Prop() trigger: ChPopoverTrigger = 'click';

  /** Emitted when the popover transitions to open. */
  @Event() chOpen: EventEmitter<void>;

  /** Emitted when the popover transitions to closed. */
  @Event() chClose: EventEmitter<void>;

  @State() private resolvedPlacement?: ChOverlayPlacement;

  connectedCallback() {
    this.watchViewport();
    if (this.panelEl) {
      this.attachPanelListeners();
    }
  }

  componentDidLoad() {
    this.mounted = true;
    this.attachPanelListeners();
    if (!this.label) {
      warnMissingName(this.el, 'ch-popover', 'pass a label prop describing the panel');
    }
    this.associate();
    if (this.open) {
      this.syncOpenEvent(true);
      this.syncPopover();
      this.position();
    }
  }

  componentDidRender() {
    this.syncPopover();
  }

  disconnectedCallback() {
    this.detachPanelListeners();
    this.cleanup?.();
    this.cleanup = undefined;
    this.cancelCloseTimer();
  }

  private attachPanelListeners() {
    this.detachPanelListeners();
    this.panelEl?.addEventListener('mouseenter', this.handlePanelMouseEnter);
    this.panelEl?.addEventListener('mouseleave', this.handlePanelMouseLeave);
  }

  private detachPanelListeners() {
    this.panelEl?.removeEventListener('mouseenter', this.handlePanelMouseEnter);
    this.panelEl?.removeEventListener('mouseleave', this.handlePanelMouseLeave);
  }

  @Watch('open')
  handleOpenChange(open: boolean) {
    this.syncOpenEvent(open);
    if (open) {
      this.needsPosition = true;
      this.associate();
      return;
    }
    this.cancelCloseTimer();
    this.needsPosition = false;
    this.offset = undefined;
    this.resolvedPlacement = undefined;
    this.associate();
  }

  @Watch('placement')
  handlePlacementChange() {
    if (this.open) {
      this.position();
    }
  }

  @Listen('mouseenter')
  handleMouseEnter() {
    if (this.trigger !== 'hover') {
      return;
    }
    this.cancelCloseTimer();
    this.open = true;
  }

  @Listen('mouseleave')
  handleMouseLeave() {
    if (this.trigger !== 'hover') {
      return;
    }
    this.scheduleClose();
  }

  @Listen('focusin')
  handleFocusIn() {
    if (this.trigger !== 'hover' || this.suppressFocusOpen) {
      return;
    }
    this.cancelCloseTimer();
    this.open = true;
  }

  @Listen('focusout')
  handleFocusOut(event: FocusEvent) {
    if (this.trigger !== 'hover') {
      return;
    }
    const relatedTarget = event.relatedTarget as Node | null;
    if (relatedTarget && this.isInside(relatedTarget)) {
      return;
    }
    this.cancelCloseTimer();
    this.open = false;
  }

  @Listen('pointerup')
  handlePointerUp(event: PointerEvent) {
    if (this.trigger !== 'hover' || event.pointerType !== 'touch') {
      return;
    }
    const target = event.target as Node | null;
    const path = this.pathOf(event);
    if (this.isInsidePanel(target, path)) {
      return;
    }
    this.cancelCloseTimer();
    this.open = !this.open;
  }

  @Listen('click', { target: 'document' })
  handleDocumentClick(event: MouseEvent) {
    const target = event.target as Node | null;
    const path = this.pathOf(event);

    if (!this.isInside(target, path)) {
      if (this.open) {
        this.cancelCloseTimer();
        this.open = false;
      }
      return;
    }

    if (this.trigger === 'click' && this.isOnTrigger(target, path)) {
      this.open = !this.open;
    }
  }

  @Listen('keydown', { target: 'document' })
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.open && !event.defaultPrevented) {
      event.preventDefault();
      this.cancelCloseTimer();
      this.open = false;
      this.suppressFocusOpen = true;
      this.triggerEl?.focus();
      this.suppressFocusOpen = false;
    }
  }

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

  private handlePanelMouseEnter = () => {
    if (this.trigger !== 'hover') {
      return;
    }
    this.cancelCloseTimer();
  };

  private handlePanelMouseLeave = () => {
    if (this.trigger !== 'hover') {
      return;
    }
    this.scheduleClose();
  };

  private scheduleClose() {
    this.cancelCloseTimer();
    this.closeTimer = setTimeout(() => {
      this.closeTimer = undefined;
      this.open = false;
    }, HOVER_CLOSE_DELAY);
  }

  private cancelCloseTimer() {
    if (this.closeTimer !== undefined) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }

  private syncOpenEvent(open: boolean) {
    if (open === this.lastOpen) {
      return;
    }
    this.lastOpen = open;
    if (open) {
      this.chOpen.emit();
    } else {
      this.chClose.emit();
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
    const update = () => {
      if (this.open) {
        this.position();
      }
    };
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    this.cleanup = () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }

  private pathOf(event: Event): EventTarget[] {
    return typeof event.composedPath === 'function' ? event.composedPath() : [];
  }

  private containsNode(container: Element | undefined, target: Node | null, path: EventTarget[]): boolean {
    if (!container) {
      return false;
    }
    if (path.includes(container)) {
      return true;
    }
    return target != null && (target === container || container.contains(target));
  }

  private isInside(target: Node | null, path: EventTarget[] = []): boolean {
    return this.containsNode(this.el, target, path) || this.containsNode(this.panelEl, target, path);
  }

  private isOnTrigger(target: Node | null, path: EventTarget[]): boolean {
    const trigger = this.triggerEl ?? this.slotted('trigger');
    return this.containsNode(trigger, target, path);
  }

  private isInsidePanel(target: Node | null, path: EventTarget[]): boolean {
    if (this.containsNode(this.panelEl, target, path)) {
      return true;
    }
    return Array.from(this.el.children).some(child => child.getAttribute('slot') !== 'trigger' && this.containsNode(child, target, path));
  }

  private slotted(name: string): HTMLElement | undefined {
    return Array.from(this.el.children).find(child => child.getAttribute('slot') === name) as HTMLElement | undefined;
  }

  private firstContentElement(): HTMLElement | undefined {
    return Array.from(this.el.children).find(child => child.getAttribute('slot') !== 'trigger') as HTMLElement | undefined;
  }

  private associate = () => {
    if (typeof window === 'undefined' || !this.mounted) {
      return;
    }
    const trigger = this.slotted('trigger');
    this.triggerEl = trigger;
    if (!trigger) {
      return;
    }
    const content = this.firstContentElement();
    let controlsId = this.panelId;
    if (content) {
      if (!content.id) {
        content.id = this.contentFallbackId;
      }
      controlsId = content.id;
    }
    trigger.setAttribute('aria-expanded', String(this.open));
    trigger.setAttribute('aria-controls', controlsId);
  };

  private resolvePreferredPlacement(): ChOverlayPlacement {
    if (this.placement === 'top' || this.placement === 'bottom') {
      return this.placement;
    }
    const isRtl = typeof getComputedStyle === 'function' && getComputedStyle(this.el).direction === 'rtl';
    if (this.placement === 'start') {
      return isRtl ? 'right' : 'left';
    }
    return isRtl ? 'left' : 'right';
  }

  private syncPopover() {
    const panel = this.panelEl as (HTMLElement & { showPopover?: () => void; hidePopover?: () => void }) | undefined;
    if (!panel || !this.el.isConnected) {
      return;
    }
    if (typeof panel.showPopover !== 'function' || typeof panel.hidePopover !== 'function') {
      if (this.open && this.needsPosition) {
        this.needsPosition = false;
        this.position();
      }
      return;
    }
    const isPopoverOpen = panel.matches(':popover-open');
    if (this.open) {
      const shouldPosition = !isPopoverOpen || this.needsPosition;
      if (!isPopoverOpen) {
        panel.showPopover();
      }
      if (shouldPosition) {
        this.needsPosition = false;
        this.position();
      }
      return;
    }
    if (isPopoverOpen) {
      panel.hidePopover();
    }
  }

  private position() {
    if (typeof window === 'undefined') {
      return;
    }
    const panel = this.panelEl ?? (this.panelEl = this.el.shadowRoot?.querySelector<HTMLElement>('.panel') ?? undefined);
    const probe = this.probeEl ?? (this.probeEl = this.el.shadowRoot?.querySelector<HTMLElement>('.probe') ?? undefined);
    const trigger = this.triggerEl ?? this.slotted('trigger');
    if (!panel || !probe || !trigger || panel.offsetWidth === 0) {
      return;
    }

    const anchorRect = trigger.getBoundingClientRect?.();
    if (!anchorRect) {
      return;
    }

    const topLayer = typeof (panel as { showPopover?: () => void }).showPopover === 'function';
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
    const viewport = window.visualViewport;
    const { placement, top, left } = placeOverlay({
      anchor: toSpace(anchorRect),
      surface: { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport: toSpace(
        viewport
          ? { top: viewport.offsetTop, left: viewport.offsetLeft, width: viewport.width, height: viewport.height }
          : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight },
      ),
      preferred: this.resolvePreferredPlacement(),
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

  render() {
    const { offset } = this;
    const fallbackPlacement = this.resolvePreferredPlacement();

    return (
      <Host>
        <span class="anchor">
          <span class="probe" aria-hidden="true" ref={el => (this.probeEl = el)}></span>
          <slot name="trigger" onSlotchange={this.associate}></slot>
          <div
            ref={el => {
              this.panelEl = el;
              el?.setAttribute('popover', 'manual');
            }}
            id={this.panelId}
            role="dialog"
            aria-label={this.label}
            aria-hidden={this.open ? undefined : 'true'}
            class={{
              'panel': true,
              'panel--open': this.open,
              'panel--positioned': Boolean(offset),
              [`panel--${this.resolvedPlacement ?? fallbackPlacement}`]: true,
            }}
            style={{
              '--ch-popover-offset-top': offset ? `${offset.top}px` : null,
              '--ch-popover-offset-left': offset ? `${offset.left}px` : null,
            }}
          >
            <slot onSlotchange={this.associate}></slot>
          </div>
        </span>
      </Host>
    );
  }
}
