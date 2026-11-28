import { Component, Host, Prop, h } from '@stencil/core';

export type ChToastRegionPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

/**
 * The fixed mount point for `ch-toast` notifications.
 *
 * Mount exactly one per page: it is a `role="region"` landmark named by
 * `label`, pinned to a viewport corner, and it does not take pointer events
 * itself — only the toasts inside it do, so the empty area never blocks
 * clicks. Each `ch-toast` carries its own live-region semantics
 * (`role="status"` polite, `role="alert"` assertive for `warning`), the same
 * contract as `ch-alert`, so announcements do not depend on the region's
 * `aria-live` reaching across the shadow boundary.
 *
 * ```html
 * <ch-toast-region label="Notificaciones">
 *   <ch-toast variant="positive">Guardado correctamente</ch-toast>
 * </ch-toast-region>
 * ```
 */
@Component({
  tag: 'ch-toast-region',
  styleUrl: 'ch-toast-region.css',
  shadow: true,
})
export class ChToastRegion {
  /**
   * Accessible name of the landmark region, set as `aria-label`.
   */
  @Prop() label = 'Notifications';

  /**
   * The viewport corner the toasts stack from. Bottom corners stack upwards
   * with the newest toast closest to the edge.
   */
  @Prop() position: ChToastRegionPosition = 'top-right';

  render() {
    return (
      <Host>
        <div class={{ region: true, [`region--${this.position}`]: true }} role="region" aria-label={this.label}>
          <slot></slot>
        </div>
      </Host>
    );
  }
}
