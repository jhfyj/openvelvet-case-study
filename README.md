# OpenVelvet

Mobile case study for OpenVelvet, a designer-jewelry blind box. You open a digital velvet box, reveal a real jewelry piece, then ship it home or sell it back.

The Boxes tab is the home screen. Landing on it opens the holiday campaign popup (“New holiday boxes drop”). Claiming the box walks through a holiday scene, a jewelry picker, a note, a send date, and a confirmation. The bug button and “What’s inside?” still open the vault campaign, so the same popup can show a second config.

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
src/app/index.tsx                   Boxes home screen
src/app/holiday/                    Holiday box, gift picker, note, schedule, confirmation
src/components/boxes/               Header, carousel, stats, buy button, tab bar, icons
src/components/popup/Popup.tsx      Reusable popup. Motion and dismissal only.
src/components/popup/types.ts       Popup config: title, body, image, CTA, theme, dismiss
src/content/tiers.ts                Essential plus four placeholder carousel tiers
src/content/christmas-gifting.ts    Holiday velvet gift-box campaign
src/content/vault-arrival.ts        Second campaign, to show the popup is reusable
src/theme/tokens.ts                 Placeholder color, type, spacing, and popup themes
src/theme/type.ts                   Literata for serif, system / Inter for sans
assets/home/                        Transparent box cutouts used by the carousel
```

Path alias `@/` points at `src/`.

On web, the layout reserves the status-bar band from the reference frame so a 393×852 viewport lines up with the screenshot. The status bar itself is system UI and is not drawn.

## Approximations

The Figma frame was a flat screenshot, so type, icons, and the halo are rebuilt rather than taken from layers.

- Serif is Literata. The original face is unidentified.
- Sans is the system font on iOS, Inter on web and Android.
- The Essential box is a transparent cutout of the 3x screenshot. Grove, Atelier, Maison, and Heirloom are recolors, labeled “Placeholder tier”.
- The halo, sparkles, buy-button glass, and tab icons are drawn to match the screenshot, not exported vectors.

## Popup

Pass a `PopupConfig` into `<Popup />`. Configs are data: the CTA is an action id (`unwrap-gift`, `open-box`), and the screen decides what that id does. A gift-box opening interaction is not built yet. `unwrap-gift` is the hook for that later.

Dismissal flags default to on:

- `backdrop` — tap the dimmed layer
- `closeButton` — press Close
- `swipe` — drag the card down

The holiday config turns all three on. The vault config turns swipe off, so the two campaigns do not behave the same way. On web, Escape also closes the popup.

Theme values in `src/theme/tokens.ts` are stand-ins. Drop the real palette and type in there when they exist.
