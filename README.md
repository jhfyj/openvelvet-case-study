# OpenVelvet

Mobile case study for OpenVelvet, a designer-jewelry blind box. You open a digital velvet box, reveal a real jewelry piece, then ship it home or sell it back.

This repo is the scaffold. The homepage on screen is a placeholder until a reference screenshot is recreated. The popup is a stub: it already opens, closes, and dismisses from config, and the visual design is intentionally unfinished.

## Run

Requires Node.js 22.13 or newer.

```bash
npm install
npx expo start
```

- **Expo Go:** install Expo Go, then scan the QR code from the terminal. The app uses Expo SDK 58.
- **Web:** press `w` in the terminal, or run `npm run web`. Web uses react-native-web so the same screens can be previewed in a browser.
- **iOS simulator / Android emulator:** press `i` or `a` from the dev server. iOS builds need macOS.

Other scripts:

```bash
npm run lint
npm run typecheck
```

## Structure

```
src/app/_layout.tsx                 Root stack, gesture root, safe area
src/app/index.tsx                   Placeholder home. Replace this with the homepage.
src/components/popup/Popup.tsx      Reusable popup. Motion and dismissal only.
src/components/popup/types.ts       Popup config: title, body, image, CTA, theme, dismiss
src/content/christmas-gifting.ts    Holiday velvet gift-box campaign
src/content/vault-arrival.ts        Second campaign, to show the popup is reusable
src/theme/tokens.ts                 Placeholder color, type, spacing, and popup themes
assets/placeholders/                Stand-in images. Swap these for campaign art.
```

Path alias `@/` points at `src/`.

## Popup

Pass a `PopupConfig` into `<Popup />`. Configs are data: the CTA is an action id (`unwrap-gift`, `open-box`), and the screen decides what that id does. A gift-box opening interaction is not built yet. `unwrap-gift` is the hook for that later.

Dismissal flags default to on:

- `backdrop` — tap the dimmed layer
- `closeButton` — press Close
- `swipe` — drag the card down

The holiday config turns all three on. The vault config turns swipe off, so the two campaigns do not behave the same way. On web, Escape also closes the popup.

Theme values in `src/theme/tokens.ts` are stand-ins. Drop the real palette and type in there when they exist.
