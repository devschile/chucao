# Framework rules

- **Vanilla HTML:** Load the Chucao CDN module or import `@devschile/chucao/dist/chucao/chucao.esm.js` from the installed package. Use `ch-*` elements in markup. Set arrays and objects as JavaScript properties rather than string attributes, and subscribe with `addEventListener('chChange', handler)` when that is the event the component emits.
- **React:** Import named wrappers such as `ChButton` from `@devschile/chucao/react`. Use the wrapper's typed props and event handlers (for example, `onChClick` for `ChButton`). Pass structured props as values, not JSON.
- **Vue:** Import named wrappers such as `ChButton` from `@devschile/chucao/vue`. Use bound props for JavaScript values and component listeners such as `@chClick` in SFC templates. Check the wrapper API before assuming a component supports `v-model`.
- **Svelte:** Register the elements before use. Use the custom-element property and event conventions of the project's Svelte version; do not use the React or Vue wrappers.

See the [library integration guide](https://devschile.github.io/chucao/docs/using-the-library.md) for imports, registration, and framework-specific SSR setup.
