/**
 * iOS-style push on web: while a page slides in over home, home itself drifts left about a third
 * and dims a little, then comes back when the page slides out. Home registers its phone frame here;
 * SlideInScreen drives it. Native builds get this from the Stack, so this is web only.
 */

type El = HTMLElement & { animate?: HTMLElement['animate'] };

let under: El | null = null;
let current: Animation | null = null;

export function registerUnder(node: unknown) {
  under = (node as El) ?? null;
}

const SHIFT = 0.3; // fraction of the phone width home moves left
const DIM = 0.7; // brightness of home while covered

export function pushUnder(fw: number, opts: { duration: number; easing: string }) {
  if (!under?.animate) return;
  current?.cancel();
  current = under.animate(
    [
      { transform: 'translateX(0px)', filter: 'brightness(1)', clipPath: 'inset(0px 0px 0px 0px)' },
      // Clip home's left edge by the same amount it moves, so it never leaves the phone column.
      { transform: `translateX(${-fw * SHIFT}px)`, filter: `brightness(${DIM})`, clipPath: `inset(0px 0px 0px ${fw * SHIFT}px)` },
    ],
    { ...opts, fill: 'forwards' },
  );
}

export function popUnder(fw: number, opts: { duration: number; easing: string }) {
  if (!under?.animate) return;
  current?.cancel();
  current = under.animate(
    [
      { transform: `translateX(${-fw * SHIFT}px)`, filter: `brightness(${DIM})`, clipPath: `inset(0px 0px 0px ${fw * SHIFT}px)` },
      { transform: 'translateX(0px)', filter: 'brightness(1)', clipPath: 'inset(0px 0px 0px 0px)' },
    ],
    { ...opts, fill: 'none' },
  );
}

/** Put home back exactly where it was (e.g. the page left some other way). */
export function resetUnder() {
  current?.cancel();
  current = null;
}
