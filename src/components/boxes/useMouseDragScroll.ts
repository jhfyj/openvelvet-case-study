import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/**
 * Click-and-drag paging for the box carousel on a laptop (web only).
 *
 * Phones scroll the carousel natively, but a mouse cannot drag a web scroll area, so this
 * adds it. It listens on the real DOM node instead of React props so it can:
 * - stop the browser's own image drag (it used to grab the box picture, show a ghost image
 *   and cancel the swipe halfway),
 * - capture the pointer, so letting go outside the carousel still ends the drag,
 * - leave touch alone (phones keep native scrolling),
 * - snap to the nearest box, or to the next one on a quick flick,
 * - snap after a trackpad swipe too, so the carousel never rests between two boxes.
 */
export function useMouseDragScroll({
  hostRef,
  stride,
  count,
  testID,
}: {
  hostRef: React.RefObject<unknown>;
  stride: number;
  count: number;
  testID: string;
}) {
  const sizes = useRef({ stride, count });
  sizes.current = { stride, count };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const host = hostRef.current as unknown as HTMLElement | null;
    const el = host?.querySelector<HTMLElement>(`[data-testid="${testID}"]`);
    if (!el) return;

    const DRAG_START_PX = 4; // below this a press is still a click
    const FLICK_PX_PER_MS = 0.35; // fast release moves one box even on a short drag
    const MIN_SWIPE = 0.18; // or past 18% of a box

    let id: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let startIndex = 0;
    let dragging = false;
    let touching = false;
    let samples: { x: number; t: number }[] = [];
    let settle: ReturnType<typeof setTimeout> | undefined;
    let suppressClick = false;

    const maxScroll = () => Math.max(0, el.scrollWidth - el.clientWidth);
    const clampIndex = (i: number) => Math.max(0, Math.min(sizes.current.count - 1, i));
    const nearest = () => clampIndex(Math.round(el.scrollLeft / sizes.current.stride));
    const snapTo = (index: number) => {
      const left = Math.min(maxScroll(), index * sizes.current.stride);
      // react-native-web puts its own scrollTo({ x, animated }) on the node, so call the browser's.
      if (Math.abs(el.scrollLeft - left) > 0.5) Element.prototype.scrollTo.call(el, { left, behavior: 'smooth' });
    };

    const end = (event: PointerEvent, cancelled: boolean) => {
      if (id !== event.pointerId) return;
      id = null;
      if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
      el.style.cursor = 'grab';
      if (!dragging) return;
      dragging = false;
      suppressClick = !cancelled;
      // Velocity over the last ~100 ms decides a flick.
      const now = event.timeStamp;
      const recent = samples.filter((s) => now - s.t < 100);
      const first = recent[0] ?? samples[samples.length - 1];
      const v = first && now > first.t ? (event.clientX - first.x) / (now - first.t) : 0;
      const moved = (startX - event.clientX) / sizes.current.stride;
      let index = nearest();
      if (index === startIndex) {
        if (v < -FLICK_PX_PER_MS || moved > MIN_SWIPE) index = startIndex + 1;
        else if (v > FLICK_PX_PER_MS || moved < -MIN_SWIPE) index = startIndex - 1;
      }
      snapTo(clampIndex(index));
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      id = event.pointerId;
      startX = event.clientX;
      startScroll = el.scrollLeft;
      startIndex = nearest();
      dragging = false;
      samples = [{ x: event.clientX, t: event.timeStamp }];
      clearTimeout(settle);
    };
    const onMove = (event: PointerEvent) => {
      if (id !== event.pointerId) return;
      if ((event.buttons & 1) === 0) return end(event, true); // button came up somewhere we missed
      const dx = event.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_START_PX) return;
        dragging = true;
        el.setPointerCapture?.(event.pointerId);
        el.style.cursor = 'grabbing';
      }
      event.preventDefault();
      el.scrollLeft = Math.max(0, Math.min(maxScroll(), startScroll - dx));
      samples.push({ x: event.clientX, t: event.timeStamp });
      if (samples.length > 12) samples.shift();
    };
    const onUp = (event: PointerEvent) => end(event, false);
    const onCancel = (event: PointerEvent) => end(event, true);
    const onLost = (event: PointerEvent) => {
      if (id === event.pointerId && dragging) end(event, false);
    };
    // The browser's own drag of the box image is what used to break the swipe.
    const onDragStart = (event: DragEvent) => event.preventDefault();
    // A drag should not also count as a tap on whatever is under the pointer.
    const onClick = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    // Trackpad swipes and the scroll wheel: snap once the scrolling stops.
    const onScroll = () => {
      clearTimeout(settle);
      if (dragging || touching) return;
      settle = setTimeout(() => {
        if (!dragging && !touching) snapTo(nearest());
      }, 140);
    };
    const onTouchStart = () => {
      touching = true;
      clearTimeout(settle);
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };

    el.style.cursor = 'grab';
    el.style.userSelect = 'none';
    (el.style as unknown as Record<string, string>).webkitUserSelect = 'none';
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
    el.addEventListener('lostpointercapture', onLost);
    el.addEventListener('dragstart', onDragStart, true);
    el.addEventListener('click', onClick, true);
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      clearTimeout(settle);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
      el.removeEventListener('lostpointercapture', onLost);
      el.removeEventListener('dragstart', onDragStart, true);
      el.removeEventListener('click', onClick, true);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [hostRef, testID]);
}
