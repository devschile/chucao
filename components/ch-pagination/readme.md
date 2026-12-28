# ch-pagination



<!-- Auto Generated Below -->


## Overview

Controlled pagination for a known total.

It holds no page state: `page` and `pageSize` come from the consumer and
every action emits `chPageChange` with the page it wants. That matches
`ch-table`, so a consumer wiring the two together has one model to reason
about — the table shows the rows for `page`, the pagination asks for the
next one, and nothing moves until the consumer's data does.

No numbered page list. A list of numbers is wrong more often than it is
right (it depends on how many pages fit, which depends on the font, the
locale and the container), and it is the part consumers most often need to
replace with their own. Prev/next plus a position summary covers the
default case; the summary is what tells a screen-reader user where they are.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                           | Type           | Default                       |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------- |
| `disabled`        | `disabled`         | Whether the whole control is disabled.                                                                                                                                                                                | `boolean`      | `false`                       |
| `emptyLabel`      | `empty-label`      | Shown instead of the summary when there are no rows at all.                                                                                                                                                           | `string`       | `'No results'`                |
| `label`           | `label`            | Accessible name for the navigation landmark.                                                                                                                                                                          | `string`       | `'Pagination'`                |
| `nextLabel`       | `next-label`       | Accessible name of the next-page button.                                                                                                                                                                              | `string`       | `'Next page'`                 |
| `page`            | `page`             | The current page, 1-based. Controlled by the consumer.                                                                                                                                                                | `number`       | `1`                           |
| `pageSize`        | `page-size`        | How many rows a page holds. Controlled by the consumer.                                                                                                                                                               | `number`       | `10`                          |
| `prevLabel`       | `prev-label`       | Accessible name of the previous-page button.                                                                                                                                                                          | `string`       | `'Previous page'`             |
| `size`            | `size`             | Size of the controls.                                                                                                                                                                                                 | `"md" \| "sm"` | `'md'`                        |
| `summaryTemplate` | `summary-template` | Position summary. `{first}`, `{last}` and `{total}` are replaced with the row range on this page and the row count. Consumers in another language pass their own template rather than the library hardcoding English. | `string`       | `'{first}–{last} of {total}'` |
| `total`           | `total`            | How many rows exist in total. Zero renders a disabled, empty pager.                                                                                                                                                   | `number`       | `0`                           |


## Events

| Event          | Description                                                           | Type                                               |
| -------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| `chPageChange` | Emitted when the user asks for another page. The consumer applies it. | `CustomEvent<{ page: number; pageSize: number; }>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
