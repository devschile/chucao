import { Component, Event, type EventEmitter, Host, Prop, h } from '@stencil/core';

export type ChPaginationSize = 'sm' | 'md';

let paginationIds = 0;

/**
 * Controlled pagination for a known total.
 *
 * It holds no page state: `page` and `pageSize` come from the consumer and
 * every action emits `chPageChange` with the page it wants. That matches
 * `ch-table`, so a consumer wiring the two together has one model to reason
 * about — the table shows the rows for `page`, the pagination asks for the
 * next one, and nothing moves until the consumer's data does.
 *
 * No numbered page list. A list of numbers is wrong more often than it is
 * right (it depends on how many pages fit, which depends on the font, the
 * locale and the container), and it is the part consumers most often need to
 * replace with their own. Prev/next plus a position summary covers the
 * default case; the summary is what tells a screen-reader user where they are.
 */
@Component({
  tag: 'ch-pagination',
  styleUrl: 'ch-pagination.css',
  shadow: true,
})
export class ChPagination {
  private readonly labelId = `ch-pagination-${++paginationIds}`;

  /** The current page, 1-based. Controlled by the consumer. */
  @Prop() page = 1;

  /** How many rows a page holds. Controlled by the consumer. */
  @Prop() pageSize = 10;

  /** How many rows exist in total. Zero renders a disabled, empty pager. */
  @Prop() total = 0;

  /** Accessible name for the navigation landmark. */
  @Prop() label = 'Pagination';

  /** Accessible name of the previous-page button. */
  @Prop() prevLabel = 'Previous page';

  /** Accessible name of the next-page button. */
  @Prop() nextLabel = 'Next page';

  /** Shown instead of the summary when there are no rows at all. */
  @Prop() emptyLabel = 'No results';

  /**
   * Position summary. `{first}`, `{last}` and `{total}` are replaced with the
   * row range on this page and the row count. Consumers in another language
   * pass their own template rather than the library hardcoding English.
   */
  @Prop() summaryTemplate = '{first}–{last} of {total}';

  /** Size of the controls. */
  @Prop() size: ChPaginationSize = 'md';

  /** Whether the whole control is disabled. */
  @Prop({ reflect: true }) disabled = false;

  /** Emitted when the user asks for another page. The consumer applies it. */
  @Event() chPageChange: EventEmitter<{ page: number; pageSize: number }>;

  private get pageCount(): number {
    if (this.total <= 0 || this.pageSize <= 0) {
      return 0;
    }
    return Math.ceil(this.total / this.pageSize);
  }

  /** How many rows this page shows, which is short on the last page. */
  private get rowsOnPage(): number {
    if (this.pageCount === 0) {
      return 0;
    }
    const remaining = this.total - (this.page - 1) * this.pageSize;
    return Math.max(0, Math.min(this.pageSize, remaining));
  }

  private get firstRow(): number {
    return this.rowsOnPage === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  private get lastRow(): number {
    return this.rowsOnPage === 0 ? 0 : this.firstRow + this.rowsOnPage - 1;
  }

  private go(next: number) {
    if (this.disabled || next < 1 || next > this.pageCount || next === this.page) {
      return;
    }
    this.chPageChange.emit({ page: next, pageSize: this.pageSize });
  }

  /** Fills `summaryTemplate` with this page's row range. */
  private get summary(): string {
    return this.summaryTemplate
      .replaceAll('{first}', String(this.firstRow))
      .replaceAll('{last}', String(this.lastRow))
      .replaceAll('{total}', String(this.total));
  }

  render() {
    const count = this.pageCount;
    const atStart = this.page <= 1;
    const atEnd = count === 0 || this.page >= count;
    const blocked = this.disabled || count === 0;

    return (
      <Host>
        <nav class={{ pager: true, [`pager--${this.size}`]: true }} aria-label={this.label}>
          <button class="pager__button" type="button" disabled={blocked || atStart} onClick={() => this.go(this.page - 1)} aria-label={this.prevLabel}>
            <span aria-hidden="true">‹</span>
          </button>
          <p class="pager__summary" id={this.labelId} aria-live="polite">
            {count === 0 ? this.emptyLabel : this.summary}
          </p>
          <button class="pager__button" type="button" disabled={blocked || atEnd} onClick={() => this.go(this.page + 1)} aria-label={this.nextLabel}>
            <span aria-hidden="true">›</span>
          </button>
        </nav>
      </Host>
    );
  }
}
