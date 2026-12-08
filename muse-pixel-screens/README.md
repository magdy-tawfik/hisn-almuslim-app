# Hisn Almuslim — Pixel Screens (ScreenCoder final)

مبني على كود ScreenCoder المرفق (576×1024) بدون إعادة بناء من الصفر.
القياس: `html{font-size:calc(100vw / 57.6)}` — عند عرض 1152px تكون 1rem = 20px،
والرندر النهائي بمقاس 1152×2048 بالضبط.

## structure
- `muse-pixel-screens/screen-01-adhkar-list/index.html` + `assets/` — قائمة الأذكار
- `muse-pixel-screens/screen-02-adhkar-detail/index.html` + `assets/` — شاشة الذكر
- `muse-pixel-screens/renders/` — سكرين شوت الشاشتين 1152×2048

## What was fixed vs the raw ScreenCoder output
Screen 01 (list):
- Status bar insets corrected so 9:41 and the signal/wifi/battery icons sit inside the panel like the mockup (padding 0 10rem 0 10.4rem).
- Panel top moved 6rem -> 8.6rem (bottom unchanged) and its gradient darkened so the status/title sit on plain dark, not over the corner ornament.
- Progress bars anchored from the left (`direction:ltr` on `.bar`), matching the mockup fill direction.

Screen 02 (detail) — had structural defects:
- Missing inner panel: added `.panel` (same treatment as screen 01).
- Card overlapped and clipped the title: card top 18.7rem -> 25.2rem, height 57rem -> 50.5rem (bottom unchanged at 75.7rem); all card contents shifted up by the same 6.5rem so their on-screen positions did not move.
- Title moved 15.0rem -> 17.4rem, fully visible above the card.
- Status bar moved 6.4rem -> 12.9rem (was hidden under the top corner ornament), insets matched to screen 01.
- Progress track inset 1.1rem -> 4.6rem with labels at the same inset, fill anchored from the left.

Fonts: Amiri (adhkar) / Cairo (UI text), `lang="ar" dir="rtl"`, assets are the
original ScreenCoder assets (bg.png, medallion.png, tab icons, woff2 fonts).

## Render
Chromium headless, viewport 1152×2048, deviceScaleFactor 1:
`node tools/render.js final/screen-01-adhkar-list/index.html out.png`

## GitHub
Text files (both `index.html`, both `assets/fonts.css`, this README) were
pushed via the Muse GitHub connector to `magdy-tawfik/hisn-almuslim-app`,
branch `feat/muse-pixel-screens`, under `muse-pixel-screens/` (no merge).

Binary assets are NOT in that commit: the connector snapshot only accepts
UTF-8 text, so `bg.png`, `medallion.png`, the tab icons, the `.woff2` fonts
and the render PNGs could not be pushed through it. They are in the project
zip (temporary Muse storage link shared in chat); add them under
`muse-pixel-screens/` keeping the same relative paths:
`screen-01-adhkar-list/assets/`, `screen-02-adhkar-detail/assets/`, `renders/`.
