# Third-party notices

## Evangelion UI (design language, palette tokens, typography)

This skin's visual language — the Original amber-on-black palette, squared
geometry, condensed display type, mono readouts and halation — follows
**Evangelion UI**, a React component library by @spaces_sc:

- https://www.ff.bio/ui/evangelion
- License: MIT

No EVA-UI source files are redistributed in this package; the plugin
re-implements the token values and styling rules for the Harness UI. The
`dsh-eva-*` class names and the React components in `client.js` are original to
this package.

## Fonts (loaded at runtime, not redistributed)

- Barlow Condensed — SIL Open Font License 1.1
- Share Tech Mono — SIL Open Font License 1.1
- Shippori Mincho B1 — SIL Open Font License 1.1

They are requested from Google Fonts at runtime (`fonts.googleapis.com`) and
fall back to system families when unavailable. No font binaries are bundled.

## Trademarks

《新世纪福音战士》/ Neon Genesis Evangelion and its marks are trademarks of
their respective rights holders. This plugin is an unofficial fan-made skin,
is not affiliated with or endorsed by khara, GAINAX or NERV, and contains no
official artwork. The plugin icon and preview illustration are original
geometry.
