import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { popUnder, pushUnder, resetUnder } from './pushUnder';

/**
 * iOS-style push on web. Native builds already get this from the Stack ('slide_from_right');
 * the web Stack has no screen animations, so on web we play it here.
 *
 * Everything happens inside the phone-width column: the page enters from the column's right edge
 * and the column clips it, while home underneath drifts left a third and dims (pushUnder).
 * Nothing outside the column moves or changes.
 *
 * Uses the browser's own animation engine (Web Animations API) so it stays smooth while the new
 * screen is still mounting its snow and images.
 */

const FRAME = 393;
const IN = { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
const OUT = { duration: 320, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' };

type El = HTMLElement & { animate?: HTMLElement['animate'] };

export function useSlideIn() {
  const { width } = useWindowDimensions();
  const web = Platform.OS === 'web';
  const fw = Math.min(width, FRAME);
  const pageRef = useRef<any>(null);
  const fwRef = useRef(fw);
  fwRef.current = fw;

  useLayoutEffect(() => {
    if (!web) return;
    const page = pageRef.current as El | null;
    page?.animate?.([{ transform: `translateX(${fwRef.current}px)` }, { transform: 'translateX(0px)' }], { ...IN, fill: 'backwards' });
    pushUnder(fwRef.current, IN);
  }, [web]);

  // If this page goes away without the Back slide, put home back where it was.
  useEffect(() => () => resetUnder(), []);

  /** Slide out to the right, then run `done` (usually go back). */
  const exit = useCallback(
    (done: () => void) => {
      const page = pageRef.current as El | null;
      if (!web || !page?.animate) return done();
      popUnder(fwRef.current, OUT);
      const a = page.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${fwRef.current}px)` }], { ...OUT, fill: 'forwards' });
      a.onfinish = () => {
        try {
          done();
        } catch {
          // Navigation failed: bring the page back instead of leaving a blank screen.
          a.cancel();
        }
      };
    },
    [web],
  );

  return { fw, pageRef, exit };
}

export function SlideInScreen({
  slide,
  children,
}: {
  slide: { fw: number; pageRef: RefObject<any> };
  children: ReactNode;
}) {
  return (
    <View pointerEvents="box-none" style={styles.root}>
      {/* The phone-width column: clips the page so it enters from the column's own right edge. */}
      <View style={[styles.column, { width: slide.fw }]}>
        <View ref={slide.pageRef} style={styles.page}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center' },
  column: { flex: 1, overflow: 'hidden' },
  page: {
    flex: 1,
    // Soft shadow on the leading edge so the page reads as sliding over home.
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: -6, height: 0 },
  },
});
