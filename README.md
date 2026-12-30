# PDF viewer for Paseo

A [Paseo](https://paseo.sh) plugin that opens PDF files in a Paseo tab, on phones as well as on desktop and in the browser.

On iOS, desktop and web it uses the PDF viewer of the system or browser. Android has no such viewer, so there it draws the pages with [pdf.js](https://mozilla.github.io/pdf.js/), served from your Paseo host. Pinch or double-tap to zoom. When the file changes on disk, the tab updates and keeps your place.

## Install

Requires Paseo 0.23.0 or later, on both the host and the app.

```bash
paseo plugin add git:loremol/paseo-pdf-viewer
```

## Limits on Android

- Text cannot be selected and links do not open.
- Password-protected files are not supported.
- The whole file is sent to the phone before the first page appears.

## Development

```bash
npm install
npm run typecheck
paseo plugin install "$PWD"
```

`npm run typecheck` also writes `server/assets.generated.ts`, which holds the viewer page, pdf.js and its fonts. Run `npm run assets` after you change `server/viewer.html`, then `paseo plugin reload paseo-pdf-viewer`.

## License

[MIT](LICENSE). pdf.js and the fonts it ships are installed from npm under their own licenses.
