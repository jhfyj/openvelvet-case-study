import { useCallback, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

/**
 * Slides a pushed screen in from the right, iOS style, and back out to the right on close.
 * Native builds already get this from the Stack ('slide_from_right'); the web Stack has no
 * screen animations, so on web we play it here.
 *
 * On a wide browser window the app is a phone-width column in the middle, so the slide happens
 * INSIDE that column (like on a phone): the page enters at the column's right edge, not the
 * browser window's, and nothing outside the column moves. The empty space either side just
 * fades to the new screen's color.
 *
 * Web uses the browser's own animation engine (Web Animations API) so the slide runs on the
 * compositor and stays smooth even while the new screen is still mounting its snow and images.
 */

const FRAME = 393;
const IN = { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
const OUT = { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' };

type El = HTMLElement & { animate?: HTMLElement['animate'] };

export function useSlideIn() {
  const { width } = useWindowDimensions();
  const web = Platform.OS === 'web';
  const fw = Math.min(width, FRAME);
  const pageRef = useRef<any>(null);
  const gutterRef = useRef<any>(null);
  const fwRef = useRef(fw);
  fwRef.current = fw;

  useLayoutEffect(() => {
    if (!web) return;
    const page = pageRef.current as unknown as El | null;
    const gutter = gutterRef.current as unknown as El | null;
    page?.animate?.([{ transform: `translateX(${fwRef.current}px)` }, { transform: 'translateX(0px)' }], { ...IN, fill: 'backwards' });
    gutter?.animate?.([{ opacity: 0 }, { opacity: 1 }], { ...IN, fill: 'backwards' });
  }, [web]);

  /** Slide out to the right, then run `done` (usually router.back). */
  const exit = useCallback(
    (done: () => void) => {
      const page = pageRef.current as unknown as El | null;
      const gutter = gutterRef.current as unknown as El | null;
      if (!web || !page?.animate) return done();
      gutter?.animate?.([{ opacity: 1 }, { opacity: 0 }], { ...OUT, fill: 'forwards' });
      const a = page.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${fwRef.current}px)` }], { ...OUT, fill: 'forwards' });
      a.onfinish = () => done();
    },
    [web],
  );

  return { fw, pageRef, gutterRef, exit };
}

export function SlideInScreen({
  slide,
  backdrop = '#0B0306',
  children,
}: {
  slide: { fw: number; pageRef: RefObject<any>; gutterRef: RefObject<any> };
  /** Color of the space beside the phone column on wide windows. */
  backdrop?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.root}>
      {/* Side gutters (wide windows only): fade, never slide. */}
      <View pointerEvents="none" ref={slide.gutterRef} style={[StyleSheet.absoluteFill, { backgroundColor: backdrop }]} />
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
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: -8, height: 0 },
  },
});
