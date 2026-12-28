# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).


## [2.16.0](https://github.com/devschile/chucao/compare/2.15.0...2.16.0) (2026-12-28)

### Features

* **components:** agregar los 10 componentes de la versión 2.16.0 ([#192](https://github.com/devschile/chucao/issues/192)) ([ede78ec](https://github.com/devschile/chucao/commit/ede78eca476f0ba7a8223ff5ffc5c4a04187613c))

## Unreleased

## [2.15.0](https://github.com/devschile/chucao/compare/2.14.0...2.15.0) (2026-12-08)

### Features

- **ch-kbd** — semantic `<kbd>` for a key or a `+`-delimited shortcut, with `size` (`sm`/`md`) and a raised `default` or flat `subtle` variant ([#174](https://github.com/devschile/chucao/issues/174)) ([#178](https://github.com/devschile/chucao/pull/178))
- **ch-avatar** — image, initials or glyph identity with a deterministic fallback chain, an `onerror` recovery that resets on `src`, sizes `xs`–`xl`, `circle`/`rounded`, presence `status` and `decorative` ([#175](https://github.com/devschile/chucao/issues/175)) ([#178](https://github.com/devschile/chucao/pull/178))
- **ch-avatar-group** — overlapping `ch-avatar` stack that propagates `size`, truncates at `max` and renders a `+N` pill, with an explicit `total` for a list the server already cut ([#175](https://github.com/devschile/chucao/issues/175)) ([#178](https://github.com/devschile/chucao/pull/178))
- **ch-code-block** — developer code viewer composing `ch-copy-button`, with `filename`/`language` header, non-selectable line numbers, `highlightLines`, `wrap`, `maxHeight` and a keyboard-reachable `<pre>` ([#176](https://github.com/devschile/chucao/issues/176)) ([#178](https://github.com/devschile/chucao/pull/178))

### Bug Fixes

- **ch-avatar-group** — the stacked faces never overlapped and the `+N` pill collapsed to its content; both are now sized from `--avatar-group-size` and the overlap travels as an inherited custom property ([#178](https://github.com/devschile/chucao/pull/178))
- **ch-kbd, ch-avatar** — keycap and avatar edges used a border token measuring 1.28:1 against the page, under the 3:1 WCAG 1.4.11 asks of a non-text boundary; they now use the secondary text colour ([#178](https://github.com/devschile/chucao/pull/178))
- **ch-avatar** — initials kept the base letter instead of the accented one, so "Ángel Ñúñez" read `AN` rather than `ÁÑ` ([#178](https://github.com/devschile/chucao/pull/178))


## [2.14.0](https://github.com/devschile/chucao/compare/2.13.0...2.14.0) (2026-12-06)

### Features

* **ch-combobox:** commit typed values with allowCustom ([#172](https://github.com/devschile/chucao/issues/172)) ([9b56cf2](https://github.com/devschile/chucao/commit/9b56cf28c8954e9d53179c258a013d13be572ba9)), closes [#154](https://github.com/devschile/chucao/issues/154)
* **skill:** publish @devschile/chucao-skill agent skill ([#166](https://github.com/devschile/chucao/issues/166)) ([c006e22](https://github.com/devschile/chucao/commit/c006e22d585a695a0810471dfefd293a9c394100))

### Bug Fixes

* **release-mcp:** write the npm token where pnpm publish reads it ([#167](https://github.com/devschile/chucao/issues/167)) ([1bf1ec9](https://github.com/devschile/chucao/commit/1bf1ec98fe1ad809efa584e6f7514249e9debe5c))

## [2.13.0](https://github.com/devschile/chucao/compare/2.12.0...2.13.0) (2026-12-06)

### Features

* **ch-file-upload:** add clear() and getFiles() selection API ([#165](https://github.com/devschile/chucao/issues/165)) ([5f52672](https://github.com/devschile/chucao/commit/5f526723babd53c01c7bb4a092d2d40a59be4c3c))
* **ch-page-header:** add sticky app-bar variant and edge bleed ([#163](https://github.com/devschile/chucao/issues/163)) ([9d155e3](https://github.com/devschile/chucao/commit/9d155e37f0d8bed4e91be11d1f41df00ee1d4725))
* **mcp:** add read-only @devschile/chucao-mcp server ([#164](https://github.com/devschile/chucao/issues/164)) ([867ff63](https://github.com/devschile/chucao/commit/867ff63c30e6d4d7ca66c867f0630899d1906b98))

## [2.12.0](https://github.com/devschile/chucao/compare/2.11.1...2.12.0) (2026-12-01)

### Features

* **ch-table:** footer slot y encabezados enriquecidos ([#150](https://github.com/devschile/chucao/issues/150), [#151](https://github.com/devschile/chucao/issues/151)) ([#162](https://github.com/devschile/chucao/issues/162)) ([f520639](https://github.com/devschile/chucao/commit/f520639188b10235507b8b6c69bfdf5a44cacfd5))

## [2.11.1](https://github.com/devschile/chucao/compare/2.11.0...2.11.1) (2026-11-30)

### Bug Fixes

* **ch-tooltip:** render bubble as manual popover to escape clipping ([#161](https://github.com/devschile/chucao/issues/161)) ([12422de](https://github.com/devschile/chucao/commit/12422decaf20a703e835d4c03612c62419fb9d20)), closes [#157](https://github.com/devschile/chucao/issues/157)
* pin modal close, localize pagination, add action glyphs, defer menu ARIA ([#160](https://github.com/devschile/chucao/issues/160)) ([e4d0308](https://github.com/devschile/chucao/commit/e4d0308ea2eb6544cd125b1dcdf667ef48e83e61)), closes [#152](https://github.com/devschile/chucao/issues/152) [#153](https://github.com/devschile/chucao/issues/153) [#156](https://github.com/devschile/chucao/issues/156) [#158](https://github.com/devschile/chucao/issues/158)

## [2.11.0](https://github.com/devschile/chucao/compare/2.10.0...2.11.0) (2026-11-29)

### Features

* **tokens:** tema claro opt-in vía data-theme ([#148](https://github.com/devschile/chucao/issues/148)) ([f68ad3e](https://github.com/devschile/chucao/commit/f68ad3ec4d6b263e9b94c0945f1dc0d387698638))

## [2.10.0](https://github.com/devschile/chucao/compare/2.9.0...2.10.0) (2026-11-28)

### Features

* **ch-copy-button:** copy value to clipboard with feedback ([#137](https://github.com/devschile/chucao/issues/137)) ([#140](https://github.com/devschile/chucao/issues/140)) ([1397728](https://github.com/devschile/chucao/commit/139772825778c9936c75f264eb80fa24eded0f34))
* **ch-file-upload:** file picker with drag & drop zone ([#141](https://github.com/devschile/chucao/issues/141)) ([79a8e31](https://github.com/devschile/chucao/commit/79a8e31880dcea28924b33bab30d5dd3aa58eb10)), references [#138](https://github.com/devschile/chucao/issues/138)
* **ch-menu:** action menu behind a trigger slot ([#142](https://github.com/devschile/chucao/issues/142)) ([1a51730](https://github.com/devschile/chucao/commit/1a5173050d5d6c8b68ad076fd353587aded53245)), closes [#139](https://github.com/devschile/chucao/issues/139)
* **ch-toast:** transient notifications in a fixed region ([#88](https://github.com/devschile/chucao/issues/88)) ([#135](https://github.com/devschile/chucao/issues/135)) ([2163da5](https://github.com/devschile/chucao/commit/2163da588fe05def2073fbe8ad47a6267529040c))

### Bug Fixes

* **ch-tooltip:** open on tap for touch pointers ([#51](https://github.com/devschile/chucao/issues/51)) ([#136](https://github.com/devschile/chucao/issues/136)) ([2c251ba](https://github.com/devschile/chucao/commit/2c251ba19ed09b49474102557f017b7859f4a0dc))

## [2.9.0](https://github.com/devschile/chucao/compare/2.8.0...2.9.0) (2026-11-28)

### Features

* **ch-combobox:** single and multiple select ([#84](https://github.com/devschile/chucao/issues/84)) ([#131](https://github.com/devschile/chucao/issues/131)) ([29f4cc8](https://github.com/devschile/chucao/commit/29f4cc845531f55a4955bfae48a5253106e953da))

### Bug Fixes

* **ci:** cache-bust the released bundle fetch in check:released ([#130](https://github.com/devschile/chucao/issues/130)) ([f457d2e](https://github.com/devschile/chucao/commit/f457d2e9474388f0e0ac5304a997b98bbcf137ba))
* **ci:** skip the docs deploy until the release carries the gallery ([#133](https://github.com/devschile/chucao/issues/133)) ([0391a6e](https://github.com/devschile/chucao/commit/0391a6edfaf2007cbddc2f5762c0ee4d35ee2cc4)), references [#132](https://github.com/devschile/chucao/issues/132)
* **ci:** stop npm validation from blocking the release pipeline ([#128](https://github.com/devschile/chucao/issues/128)) ([0ae7d76](https://github.com/devschile/chucao/commit/0ae7d76911785bd8611c65047bcbfcc653f84116))

## [2.8.0](https://github.com/devschile/chucao/compare/2.7.1...2.8.0) (2026-11-28)

### Features

* **ch-otp-input,ch-pagination,ch-confirm-dialog:** OTP, pager and confirmation — Stage 3 U-J, U-M, U-G ([#126](https://github.com/devschile/chucao/issues/126)) ([0470237](https://github.com/devschile/chucao/commit/0470237af17992f5adcd4f7a02d93a1a7cd94226)), references [#85](https://github.com/devschile/chucao/issues/85) [#78](https://github.com/devschile/chucao/issues/78) [#87](https://github.com/devschile/chucao/issues/87)

## [2.7.1](https://github.com/devschile/chucao/compare/2.7.0...2.7.1) (2026-11-28)

### Bug Fixes

* **ch-tooltip:** keep the bubble aligned in a nested containing block ([bf42249](https://github.com/devschile/chucao/commit/bf42249125eaf7e127c1de5bc1038842ef7b7ceb)), references [#50](https://github.com/devschile/chucao/issues/50)

## [2.7.0](https://github.com/devschile/chucao/compare/2.6.0...2.7.0) (2026-11-28)

### Features

* **ch-table,ch-number-input:** grid and numeric input — Stage 3 U-E and U-I ([#124](https://github.com/devschile/chucao/issues/124)) ([f60e43c](https://github.com/devschile/chucao/commit/f60e43cdc122f56123086bf79695bef3335381e4)), references [#77](https://github.com/devschile/chucao/issues/77) [#86](https://github.com/devschile/chucao/issues/86)

### Bug Fixes

* **ci:** let the tag-on-main check resolve ancestry ([#123](https://github.com/devschile/chucao/issues/123)) ([520e927](https://github.com/devschile/chucao/commit/520e9277f0609424d2107a44df20ed4ce8f723d7))
* **ci:** verify the CDN against the emitted chunks, not both name variants ([#122](https://github.com/devschile/chucao/issues/122)) ([76f1eae](https://github.com/devschile/chucao/commit/76f1eaefd33b7f65239afe1a81acc6e643fce44f))

## [2.6.0](https://github.com/devschile/chucao/compare/2.5.0...2.6.0) (2026-11-27)

### Features

* **ch-description-list,ch-timeline:** semantic detail and history lists + shape evidence ([#120](https://github.com/devschile/chucao/issues/120)) ([b2651fc](https://github.com/devschile/chucao/commit/b2651fc5bb680692874282b47d3a405a0a8c0ef5)), closes [#81](https://github.com/devschile/chucao/issues/81) [#83](https://github.com/devschile/chucao/issues/83), references [#77](https://github.com/devschile/chucao/issues/77) [#81](https://github.com/devschile/chucao/issues/81) [#77](https://github.com/devschile/chucao/issues/77) [#81](https://github.com/devschile/chucao/issues/81) [#83](https://github.com/devschile/chucao/issues/83)
* **ch-stat:** dashboard metric with a greyscale-safe tone cue ([#121](https://github.com/devschile/chucao/issues/121)) ([ce54b2c](https://github.com/devschile/chucao/commit/ce54b2cfe9b7534831d8eac9e4c005189e193cf2)), closes [#80](https://github.com/devschile/chucao/issues/80)

## [2.5.0](https://github.com/devschile/chucao/compare/2.4.0...2.5.0) (2026-11-27)

### Features

* **icons:** add `ch-icon` and `ch-icon-button` on a vendored Lucide set ([#92](https://github.com/devschile/chucao/issues/92))
* **alert,badge:** signal status with shape instead of colour alone ([#42](https://github.com/devschile/chucao/issues/42))
* **page-header:** add `ch-page-header` ([#75](https://github.com/devschile/chucao/issues/75))
* **packaging:** give every component a real subpath export, and fix the `require` targets that pointed at unpublished files ([#24](https://github.com/devschile/chucao/issues/24))

### Bug Fixes

* **tooltip:** flip and shift the bubble so it stays on screen, and keep it anchored inside a scrolling modal or drawer ([#50](https://github.com/devschile/chucao/issues/50))

### Documentation

* document the app navigation pattern with `ch-drawer` instead of a `ch-sidebar` component ([#76](https://github.com/devschile/chucao/issues/76))
* document the browser test project and the overlay collision contract
## [2.3.0](https://github.com/devschile/chucao/compare/2.2.0...2.3.0) (2026-09-20)

### Features

* **modal:** add a size prop for the maximum width ([#100](https://github.com/devschile/chucao/issues/100)) ([da6d293](https://github.com/devschile/chucao/commit/da6d293cf0a564685ff828b23fd7c7dbee18f22d)), closes [#99](https://github.com/devschile/chucao/issues/99)

## [2.2.0](https://github.com/devschile/chucao/compare/2.1.0...2.2.0) (2026-09-19)

### Features

* **ch-button:** add variants, sizes, loading, href and icon slots ([#91](https://github.com/devschile/chucao/issues/91)) ([#95](https://github.com/devschile/chucao/issues/95)) ([75081cb](https://github.com/devschile/chucao/commit/75081cb75d065ce62f2cddfc0e83f3238e5b4349))
* **ch-drawer:** add sliding side panel component ([#90](https://github.com/devschile/chucao/issues/90)) ([#96](https://github.com/devschile/chucao/issues/96)) ([e111fcd](https://github.com/devschile/chucao/commit/e111fcda115165659247d27ae200f7a9be052f27))
* **ch-segmented-control:** add compact segmented selector component ([#82](https://github.com/devschile/chucao/issues/82)) ([#97](https://github.com/devschile/chucao/issues/97)) ([bb43e8b](https://github.com/devschile/chucao/commit/bb43e8baa9fe55ac2a7bf96b17e07147ec659b8b))
* **ci:** gate the AI surfaces against components and tokens that do not exist ([#73](https://github.com/devschile/chucao/issues/73)) ([03af32c](https://github.com/devschile/chucao/commit/03af32c0971f4f3fc8883881a2546037dbae9f9a)), closes [#58](https://github.com/devschile/chucao/issues/58)

## [2.1.0](https://github.com/devschile/chucao/compare/2.0.0...2.1.0) (2026-09-07)

### Features

* add ch-emoji component ([#68](https://github.com/devschile/chucao/issues/68)) ([f2b1f3c](https://github.com/devschile/chucao/commit/f2b1f3c0a2854d3ca675b988c3ae49c170cbdf7b))
* add llms.txt generation from existing sources ([#67](https://github.com/devschile/chucao/issues/67)) ([18b4487](https://github.com/devschile/chucao/commit/18b448710a105d0106c095b79c378134a16990a4)), closes [#56](https://github.com/devschile/chucao/issues/56)

## [2.0.0](https://github.com/devschile/chucao/compare/1.8.0...2.0.0) (2026-08-29)

### Features

* **forms:** make form controls participate in native forms via ElementInternals ([#63](https://github.com/devschile/chucao/issues/63)) ([8d64838](https://github.com/devschile/chucao/commit/8d6483831e38cf32b8b2df7ae4caf891ba393d91)), closes [#22](https://github.com/devschile/chucao/issues/22)

## [1.8.0](https://github.com/devschile/chucao/compare/1.7.0...1.8.0) (2026-08-28)

### Features

* **docs-site:** mostrar la escala de tamaños de tipografía ([#46](https://github.com/devschile/chucao/issues/46)) ([51e4aa4](https://github.com/devschile/chucao/commit/51e4aa46ade1a619bae7abe0110cbb9c84485282)), closes [#43](https://github.com/devschile/chucao/issues/43)
* **modal:** add ch-modal built on the native dialog element ([#48](https://github.com/devschile/chucao/issues/48)) ([5067a62](https://github.com/devschile/chucao/commit/5067a62d57a8175efe61349cd98ffb711336d94d)), closes [#20](https://github.com/devschile/chucao/issues/20) [#20](https://github.com/devschile/chucao/issues/20), references [#20](https://github.com/devschile/chucao/issues/20)
* **tooltip:** add ch-tooltip with slot-based accessible association ([#52](https://github.com/devschile/chucao/issues/52)) ([2363df3](https://github.com/devschile/chucao/commit/2363df38a8590dea375986bdc8649defce92bfcb)), closes [#19](https://github.com/devschile/chucao/issues/19), references [#19](https://github.com/devschile/chucao/issues/19) [#47](https://github.com/devschile/chucao/issues/47)

### Bug Fixes

* **docs-site:** keep main-content inside the page-shell wrap width ([4629138](https://github.com/devschile/chucao/commit/4629138afb28c45ce04a9572569ca698464f8e52))

## [1.7.0](https://github.com/devschile/chucao/compare/1.6.0...1.7.0) (2026-08-25)

### Features

* **alert:** add ch-alert status message component ([#44](https://github.com/devschile/chucao/issues/44)) ([6ff199c](https://github.com/devschile/chucao/commit/6ff199c1b4c41fc72a1cef1eb4b2090892100dba)), closes [#17](https://github.com/devschile/chucao/issues/17), references [#17](https://github.com/devschile/chucao/issues/17) [#17](https://github.com/devschile/chucao/issues/17)
* **docs-site:** add docs:serve to preview the gallery against the local build ([#33](https://github.com/devschile/chucao/issues/33)) ([e1f22ea](https://github.com/devschile/chucao/commit/e1f22eaccffd3a1973e08ab0ce56eff839f55328)), closes [#18](https://github.com/devschile/chucao/issues/18)
* **docs-site:** make the component gallery navigable ([#35](https://github.com/devschile/chucao/issues/35)) ([afa36da](https://github.com/devschile/chucao/commit/afa36dad161d25044dcfc6281895984cafda2e2c)), references [#34](https://github.com/devschile/chucao/issues/34)
* **spinner:** add ch-spinner loading indicator ([#32](https://github.com/devschile/chucao/issues/32)) ([b6bbb8a](https://github.com/devschile/chucao/commit/b6bbb8a613a18c03e4b82411adacc11ea73bad24)), closes [#16](https://github.com/devschile/chucao/issues/16), references [#27](https://github.com/devschile/chucao/issues/27) [#16](https://github.com/devschile/chucao/issues/16)
* **tokens:** reproducible token regeneration via a fixed toki (closes [#21](https://github.com/devschile/chucao/issues/21), addresses [#29](https://github.com/devschile/chucao/issues/29)) ([#30](https://github.com/devschile/chucao/issues/30)) ([9849696](https://github.com/devschile/chucao/commit/9849696e39cb91ba374f98c7f1341723f727c4c5))

## [1.6.0](https://github.com/devschile/chucao/compare/1.5.3...1.6.0) (2026-08-16)

### Features

- **ssr:** ship server-side renderer via dist-hydrate-script ([a6b99d9](https://github.com/devschile/chucao/commit/a6b99d9f6e6fc8b37928fd7e77de0716eb5ff8fc))

## [1.5.3](https://github.com/devschile/chucao/compare/1.5.2...1.5.3) (2026-08-16)

### Bug Fixes

- **build:** disable stencil hydrated flag to prevent SSR hydration mismatch ([4e1b420](https://github.com/devschile/chucao/commit/4e1b4207ef2aa241ba8c02dbbe2b79ff8d27bfe9))

## [1.5.2](https://github.com/devschile/chucao/compare/1.5.1...1.5.2) (2026-08-16)

### Bug Fixes

- **link:** expose underline opt-out via custom property and part ([3db9000](https://github.com/devschile/chucao/commit/3db9000b2c0d7b1bfc21e8877465a6e2965defe7))

## [1.5.1](https://github.com/devschile/chucao/compare/1.5.0...1.5.1) (2026-08-11)

### Bug Fixes

- **switch:** keep thumb inside the track when checked ([f2b9544](https://github.com/devschile/chucao/commit/f2b9544d0f40f13565a58fd8da7a01a2331b62da))

## [1.5.0](https://github.com/devschile/chucao/compare/1.4.0...1.5.0) (2026-08-11)

### Features

- **nav:** add ch-link, ch-divider, ch-tabs and ch-accordion ([97fdbe6](https://github.com/devschile/chucao/commit/97fdbe6fb276e72d25aa69d89ca8db18dda0b288))

## [1.4.0](https://github.com/devschile/chucao/compare/1.3.0...1.4.0) (2026-08-10)

### Features

- **form:** add validation states and four new form controls ([ef6901d](https://github.com/devschile/chucao/commit/ef6901def5bb85802dd78b5f9fda14d25ecd4275))

## [1.3.0](https://github.com/devschile/chucao/compare/1.2.0...1.3.0) (2026-08-10)

### Features

- **docs:** generate the component gallery from scripts ([9e72dc7](https://github.com/devschile/chucao/commit/9e72dc76cb2c277126cdc59cea8e1f183dcd5f8b))
- **tokens:** expand token schema and de-hardcode component styles ([27b063f](https://github.com/devschile/chucao/commit/27b063f2913f9867e5e252f9bff83e50bf8877e5))

## [1.2.0](https://github.com/devschile/chucao/compare/1.1.0...1.2.0) (2026-08-09)

### Features

- **ci:** publish docs site to GitHub Pages and CDN gallery ([6b7736e](https://github.com/devschile/chucao/commit/6b7736ef257ae848300f284d39a8eab9f4fbf9f1))
- **fonts:** serve self-hosted fonts from a static chucao/fonts/ prefix ([bfb8c98](https://github.com/devschile/chucao/commit/bfb8c9817a83539be69bd2d7c3a5fd81fe07b714))
- **readme:** update logo drawn by [@irmirx](https://github.com/irmirx) ([7f022dd](https://github.com/devschile/chucao/commit/7f022ddceea2c961f66d7abe00d172b4f0c7f805))

### Bug Fixes

- **ci:** rename .publish staging dir so upload-artifact picks it up ([b4996d0](https://github.com/devschile/chucao/commit/b4996d0fcd325c8324bef0d70d032d36a2179abb))

## Unreleased

### Added

- CDN deployment: every npm release now also publishes `dist/chucao/` to
  versioned, immutable URLs (`https://static.devschile.cl/chucao/<version>/`)
  plus a mutable `latest/` alias, with a manual redeploy workflow
  (`.github/workflows/deploy-cdn.yml`). Documented in
  [`docs/releasing.md`](docs/releasing.md).

### Changed

- Restructured the documentation: the root `README.md` is now a concise
  Spanish index, and its technical/brand content was split into `docs/`
  (`components.md`, `using-the-library.md`, `testing.md`, `assets.md`).
  Added `AGENTS.md` documenting repo rules for AI agents and contributors,
  including the rule that the root `README.md` must stay in Spanish.

## 1.1.0 (2026-08-08)

### Features

- **project:** rename project ([98d1871](https://github.com/devschile/chucao/commit/98d18718b25350ffa28bd75b513ef27827a29faa))

## [1.0.0] - 2026-08-08

### Added

- Initial release of `@devschile/chucao`, a StencilJS design-system component
  library published as `dist` (lazy-loading), `dist-custom-elements`
  (standalone), `react`, `vue`, and `loader` consumption targets.
- Components: `ch-badge`, `ch-button`, `ch-card`, `ch-input`, `ch-select`,
  each with `shadow: true`, a design-token-driven stylesheet, and a
  `@stencil/vitest` test file.
  - `ch-badge`: `variant` prop (`ChBadgeVariant`).
  - `ch-button`: `variant`, `disabled` and `label` props (`ChButtonVariant`),
    `chClick` event, and a visible `:focus-visible` outline.
  - `ch-card`: slot-only container.
  - `ch-input`: `type`, `value`, `placeholder`, `name`, `disabled`,
    `required` and `label` props, `chInput`/`chChange` events.
  - `ch-select`: `options`, `value`, `placeholder`, `name`, `disabled`,
    `required` and `label` props, `chChange` event.
- Accessibility baseline: `ch-input`/`ch-select` render an associated
  `<label>` (via a generated `id`/`for` pair) when their `label` prop is
  set, and `ch-button` applies its `label` prop as `aria-label` on the
  native `<button>` for icon-only usage. All interactive components rely on
  native, keyboard-accessible elements, so Tab/Space/Enter navigation works
  without extra wiring.
- Design-token pipeline: `chucao-tokens.json` → `toki` → `src/tokens/{tokens.css,tokens.ts,types.ts}`,
  consumed by `src/global/chucao.css` and every component's stylesheet.
- Documentation: `README.md` (project structure, consumption strategies,
  and a "Naming & API conventions" checklist for future components),
  `DESIGN.md` (brand identity and web design system reference), and
  auto-generated per-component `readme.md` files via the `docs-readme`
  Stencil output target.

### Fixed

- `ch-button` was missing a `disabled` prop, unlike its sibling interactive
  components `ch-input`/`ch-select`; it now exposes `disabled`, wired to the
  native `<button disabled>` attribute with a matching `.btn:disabled` style.

[1.0.0]: https://github.com/devschile/chucao/releases/tag/v1.0.0
