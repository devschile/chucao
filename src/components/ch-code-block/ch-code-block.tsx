import { Component, Host, Prop, State, h } from '@stencil/core';

import '../ch-copy-button/ch-copy-button';
import { parseLines } from './parse-lines';

/**
 * A developer code snippet with a copy button.
 *
 * Pass the source through `code` and it renders line by line, preserving
 * indentation; the copy button receives the same string. Alternatively leave
 * `code` empty and put already-highlighted markup (Shiki, Prism) in the
 * default slot — the component reads its `textContent` so copying still
 * produces plain text.
 *
 * `filename` or `language` turn on a header bar with a caption; without
 * either, the copy button floats over the top-right corner. `showLineNumbers`
 * adds a gutter that is `aria-hidden` and unselectable, so a mouse selection
 * never picks up the numbers. `highlightLines="2,5-7"` marks rows with an
 * accent edge.
 *
 * The `<pre>` is focusable (`role="region"`) so a keyboard user can scroll
 * code that overflows sideways or hits `maxHeight`.
 *
 * ```html
 * <ch-code-block filename="src/index.ts" language="ts" highlight-lines="2">
 *   <span slot="actions"><ch-button size="sm" variant="ghost">Abrir</ch-button></span>
 * </ch-code-block>
 * ```
 */
@Component({
  tag: 'ch-code-block',
  styleUrl: 'ch-code-block.css',
  shadow: true,
})
export class ChCodeBlock {
  /** Raw source code. Preserves exact indentation and newlines. */
  @Prop() code?: string;

  /** Language identifier (`ts`, `bash`, `html`…), shown as a tag. */
  @Prop() language?: string;

  /** File path or title shown in the header bar. */
  @Prop() filename?: string;

  /** Render a copy button bound to the resolved code. On by default. */
  @Prop() copyable = true;

  /** Render a non-selectable, `aria-hidden` line-number gutter. */
  @Prop() showLineNumbers = false;

  /** Comma-separated lines and ranges (`"2,5-7"`) to highlight. */
  @Prop() highlightLines?: string;

  /** Wrap long lines instead of scrolling horizontally. */
  @Prop() wrap = false;

  /** CSS length constraining the height, with vertical scroll. */
  @Prop() maxHeight?: string;

  @State() private slottedText = '';
  @State() private hasActions = false;

  private get isCodeMode() {
    return this.code !== undefined && this.code !== null;
  }

  private get copyText() {
    return this.isCodeMode ? (this.code ?? '') : this.slottedText;
  }

  private get hasCaption() {
    return Boolean(this.filename || this.language);
  }

  private get hasHeader() {
    return this.hasCaption || this.hasActions;
  }

  private get lines() {
    return (this.code ?? '').split('\n');
  }

  private get highlighted() {
    return parseLines(this.highlightLines);
  }

  private get label() {
    return this.filename || this.language || 'Code snippet';
  }

  private handleSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const text = Array.from(slot.assignedNodes({ flatten: true }))
      .map(node => node.textContent ?? '')
      .join('');
    this.slottedText = text.replace(/^\s*\n+/, '').replace(/\s+$/, '');
  };

  private handleActionsChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.hasActions = slot.assignedNodes({ flatten: true }).some(node => node.nodeType === 1);
  };

  private renderActionsSlot() {
    return <slot name="actions" onSlotchange={this.handleActionsChange}></slot>;
  }

  private renderCopyButton() {
    if (!this.copyable) {
      return null;
    }
    return (
      <ch-copy-button class={{ 'code-copy': true, 'code-copy--floating': !this.hasHeader }} value={this.copyText} label="Copy code" variant="ghost" size="sm">
        Copy
      </ch-copy-button>
    );
  }

  render() {
    const { lines, highlighted } = this;

    const body = (
      <div class={{ 'code-scroll': true, 'code-scroll--wrap': this.wrap }} style={this.maxHeight ? { maxHeight: this.maxHeight } : undefined}>
        {this.isCodeMode && this.showLineNumbers && (
          <div class="code-gutter" aria-hidden="true">
            {lines.map((_line, index) => (
              <span class={{ 'code-number': true, 'code-row--highlight': highlighted.has(index + 1) }}>{index + 1}</span>
            ))}
          </div>
        )}
        <pre class="code-pre" tabindex="0" role="region" aria-label={this.label}>
          {this.isCodeMode ? (
            <code>
              {lines.map((line, index) => (
                <span class={{ 'code-line': true, 'code-row--highlight': highlighted.has(index + 1) }}>
                  {line}
                  {index < lines.length - 1 ? '\n' : ''}
                </span>
              ))}
            </code>
          ) : (
            <code>
              <slot onSlotchange={this.handleSlotChange}></slot>
            </code>
          )}
        </pre>
      </div>
    );

    return (
      <Host class={{ 'code-block': true }}>
        {this.hasHeader ? (
          <figure class="code-figure">
            <figcaption class="code-caption">
              <span class="code-heading">
                {this.filename && <span class="code-filename">{this.filename}</span>}
                {this.language && <span class="code-language">{this.language}</span>}
              </span>
              <span class="code-caption-end">{this.hasHeader && this.renderCopyButton()}</span>
            </figcaption>
            {body}
          </figure>
        ) : (
          <div class="code-plain">
            {this.renderCopyButton()}
            {body}
          </div>
        )}
        {/* One actions slot for the whole render. In header mode it lives in
            the caption; otherwise it stays here and is laid out into the
            floating corner by `display: contents`. Rendering it conditionally
            would drop the element whose `slotchange` promotes the header. */}
        <div class="code-probe">{this.renderActionsSlot()}</div>
      </Host>
    );
  }
}
