---
applyTo: "app/**"
---

# App rules

- Pure rules in `app/js/domain/*.js` (no DOM, no Date.now inside - pass time in).
- UI in `app/js/main.js`; build elements with `h()`/`s()` from `app/js/ui/dom.js`;
  attach events with properties like `onclick`, never inline HTML attributes.
- No external URLs, fonts, scripts or images; the CSP in `index.html` is
  `default-src 'self'`.
- All text through `t('key')`; add keys to both `en` and `id` in `i18n.js`.
- Child controls are at least 44 x 44 px; animations stop in calm mode and
  under `prefers-reduced-motion`.
