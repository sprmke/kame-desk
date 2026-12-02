# KameDesk identity

Approved reference: the user's attached number 3, a curved two-piece healthcare cross. The vector is a clean reconstruction of that concept. Blue `#4B97DE`, pale blue `#A8D5F5`, white. Do not confuse the selection with the capsule numbered 3 in another exploration.

Canonical geometry: `apps/web/src/components/brand/brandGeometry.json`. Both `ProductMark` and the exporter read it. Rebuild with `python3 scripts/dev/generate-brand-assets.py` (Python 3 + Pillow). No model regeneration is needed for derived exports.

## Mark rules

- **Tile:** 100-unit square, corner radius 32 (`tile.radius`), fill `#4B97DE`. Matches the iOS/Android squircle family.
- **Padding:** the cross is scaled to 88% about the tile centre (`mark.scale`), so it never touches an edge. Keep at least 12 units of clear blue on every side.
- **Two pieces:** white piece first, pale blue `#A8D5F5` second, no outline, no gradient, no shadow inside the tile.
- **Variants** in `ProductMark`: `tile` (app icon, default), `mark` (cross on an existing brand surface), `mono` (`currentColor`, for watermarks and overlays).
- **Never** rewrap the tile in another colored square or give it a border. Size the mark, not a background behind it.

| Use                 | Assets under `apps/web/public`                                               |
| ------------------- | ---------------------------------------------------------------------------- |
| Browser             | `favicon.svg`, ICO with 16/32/48/64/128/256 frames, 16/32/48 PNG             |
| Apple               | `apple-touch-icon.png` (180); `brand/apple-touch-icon-{120,152,167,180}.png` |
| Android/PWA         | 96/192/512 any icons; separate opaque 192/512 maskable icons                 |
| Safari / Windows    | monochrome pinned-tab SVG; `browserconfig.xml` and 70/150/310 tiles          |
| Native artwork      | opaque 1024 app-store master; artwork only, not a submitted native app       |
| Master / standalone | SVG icon, 512/1024/2048 PNG; transparent blue, white, dark marks             |
| Wordmark            | light/dark SVG and 1280x360 transparent PNG; editable Arial/system text      |
| Sharing             | 1200x630 OG, dark OG, 1200x600 Twitter, 1200 square                          |
| Preview             | `brand/brand-preview.png`, showing actual exports and small sizes            |

Maskable artwork fits within the central safe circle. Apple and native masters have full-bleed opaque backgrounds so the OS supplies its mask. White standalone artwork needs a dark surface. Keep SVGs as the scalable originals. The root document links the manifest, fallback favicons, touch icon, pinned-tab icon and sharing metadata. Push notifications use `/icon-192.png` with `/brand/notification-icon.png` as the badge.

Social images are emitted as root-relative paths. Set `VITE_PUBLIC_ORIGIN` (for example `https://app.kamedesk.com`) in the deployed web environment so `__root.tsx` turns `og:image` and `twitter:image` into absolute URLs; without it crawlers may skip the preview image.

Applied in the sidebar, marketing header and CTA, authentication, onboarding, patient portal, browser metadata and PWA. Existing theme tokens are preserved; logo blue does not change the clinic theme.

activity-log: N/A — static identity assets and presentation only; no clinic or patient state changes.
