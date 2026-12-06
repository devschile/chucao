import { Component, Event, type EventEmitter, Host, Listen, Method, Prop, State, h } from '@stencil/core';

/**
 * File selection with a styled drop zone.
 *
 * The picker is a real `<input type="file">` hidden behind a button; the
 * button is what keyboard and screen-reader users activate, and clicking the
 * zone anywhere opens the same picker. Dragging files onto the zone selects
 * them too — drops are validated against `accept` because the native picker
 * filters but a drop does not.
 *
 * Deliberately **not form-associated**: an `<input type="file">` inside a
 * shadow root does not participate in the outer form's submit, so the files
 * never reach `FormData` on their own. This component is the selection UI;
 * the consumer keeps the `File[]` from `chChange` and submits them however
 * their app does. `getFiles()` reads the current selection and `clear()`
 * empties it, so a consumer can reset the zone after a successful submit or
 * from the form's `reset` handler.
 *
 * Selected files are listed under the zone so the choice is visible without
 * wiring anything up.
 */
@Component({
  tag: 'ch-file-upload',
  styleUrl: 'ch-file-upload.css',
  shadow: true,
})
export class ChFileUpload {
  private input?: HTMLInputElement;

  /**
   * Comma-separated `accept` tokens forwarded to the native input and used
   * to validate drops: MIME types (`image/*`), extensions (`.pdf`) or both.
   */
  @Prop() accept?: string;

  /** Whether several files can be selected at once. */
  @Prop() multiple = false;

  /** Whether the control is disabled. */
  @Prop() disabled = false;

  /** The currently selected files, kept so the zone can list their names. */
  @State() private files: File[] = [];

  /** Whether a drag is currently over the zone. */
  @State() private dragging = false;

  /** Emitted with the accepted files whenever the selection changes. */
  @Event() chChange: EventEmitter<File[]>;

  /** Emitted with the files a drop rejected for not matching `accept`. */
  @Event() chReject: EventEmitter<File[]>;

  /**
   * Emitted once per `clear()` call, with `detail` `undefined` by design —
   * the cleared files are not passed along. A clear does not emit
   * `chChange`: the consumer asked for it, so it already knows the selection
   * is now empty.
   */
  @Event() chClear: EventEmitter<void>;

  /** Returns a copy of the currently selected files. */
  @Method()
  async getFiles(): Promise<File[]> {
    return [...this.files];
  }

  /**
   * Returns the component to its pristine state: empties the selection,
   * drops the drag highlight and resets the native input, so picking the
   * same file again fires `chChange`. Any interaction state added later
   * (such as a touched flag for validation) must be reset here too. Emits
   * `chClear`, not `chChange`.
   */
  @Method()
  async clear(): Promise<void> {
    this.files = [];
    this.dragging = false;
    if (this.input) {
      this.input.value = '';
    }
    this.chClear.emit();
  }

  private openPicker = () => {
    if (!this.disabled) {
      this.input?.click();
    }
  };

  private handleInputChange = () => {
    const picked = this.input?.files ? Array.from(this.input.files) : [];
    this.commit(this.multiple ? picked : picked.slice(0, 1));
  };

  @Listen('dragover')
  handleDragOver(event: DragEvent) {
    if (this.disabled) {
      return;
    }
    event.preventDefault();
    this.dragging = true;
  }

  @Listen('dragleave')
  handleDragLeave() {
    this.dragging = false;
  }

  @Listen('drop')
  handleDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging = false;
    if (this.disabled) {
      return;
    }
    const dropped = event.dataTransfer ? Array.from(event.dataTransfer.files) : [];
    const accepted = dropped.filter(file => this.accepts(file));
    const rejected = dropped.filter(file => !this.accepts(file));
    if (rejected.length > 0) {
      this.chReject.emit(rejected);
    }
    if (accepted.length === 0) {
      return;
    }
    this.commit(this.multiple ? accepted : accepted.slice(0, 1));
    // Reflect the drop in the input so a later picker open starts clean.
    if (this.input) {
      this.input.value = '';
    }
  }

  private commit(files: File[]) {
    this.files = files;
    this.chChange.emit(files);
  }

  private accepts(file: File) {
    if (!this.accept) {
      return true;
    }
    return this.accept
      .split(',')
      .map(token => token.trim().toLowerCase())
      .filter(Boolean)
      .some(token => {
        if (token.startsWith('.')) {
          return file.name.toLowerCase().endsWith(token);
        }
        if (token.endsWith('/*')) {
          return file.type.toLowerCase().startsWith(token.slice(0, -1));
        }
        return file.type.toLowerCase() === token;
      });
  }

  render() {
    return (
      <Host>
        <div class={{ 'zone': true, 'zone--dragging': this.dragging, 'zone--disabled': this.disabled }}>
          <input
            class="input"
            type="file"
            ref={el => (this.input = el)}
            accept={this.accept}
            multiple={this.multiple}
            disabled={this.disabled}
            tabindex="-1"
            aria-hidden="true"
            onChange={this.handleInputChange}
          />
          <button class="pick" type="button" disabled={this.disabled} onClick={this.openPicker}>
            <slot>Choose files</slot>
          </button>
          {this.files.length > 0 && (
            <ul class="files">
              {this.files.map(file => (
                <li key={file.name}>{file.name}</li>
              ))}
            </ul>
          )}
        </div>
      </Host>
    );
  }
}
