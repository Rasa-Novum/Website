import { useLayoutEffect, useRef } from 'react';
import './Panorama.css';

export default function Panorama({ children, layer, initialPosition = 0 }) {
  const viewport = useRef(null);
  const indicator = useRef(null);

  useLayoutEffect(() => {
    const element = viewport.current;
    const bar = indicator.current;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let position = initialPosition;
    let range = 0;
    let wheelFrame = 0;
    let target = 0;

    function stopWheel() {
      cancelAnimationFrame(wheelFrame);
      wheelFrame = 0;
    }

    function resize() {
      range = element.scrollWidth - element.clientWidth;
      bar.hidden = range <= 1;
      if (bar.hidden) return stopWheel();
      element.scrollLeft = position * range;
      bar.style.setProperty('--visible', element.clientWidth / element.scrollWidth * 100 + '%');
      remember();
    }

    function remember() {
      if (bar.hidden || range !== element.scrollWidth - element.clientWidth) return;
      position = Math.max(0, Math.min(1, element.scrollLeft / range));
      bar.style.setProperty('--position', position);
    }

    function panWithWheel(event) {
      if (bar.hidden || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const { deltaMode, deltaX, deltaY } = event;
      if (Math.abs(deltaX) >= Math.abs(deltaY)) return stopWheel();

      event.preventDefault();
      const unit = deltaMode === WheelEvent.DOM_DELTA_PAGE ? element.clientWidth
        : deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      const delta = deltaY * unit;
      if (reducedMotion.matches) {
        stopWheel();
        element.scrollLeft += delta;
        return;
      }

      // Accumulate wheel ticks, but discard momentum when reversing direction.
      let current = element.scrollLeft / range;
      if (!wheelFrame || (target - current) * delta < 0) target = current;
      target = Math.max(0, Math.min(1, target + delta / range));
      if (wheelFrame) return;

      let previous = performance.now();
      function glide(now) {
        const elapsed = Math.max(0, now - previous);
        previous = now;
        current += (target - current) * (1 - Math.exp(-elapsed / 42));
        const done = Math.abs(target - current) * range < .5;
        element.scrollLeft = (done ? target : current) * range;
        wheelFrame = done ? 0 : requestAnimationFrame(glide);
      }
      wheelFrame = requestAnimationFrame(glide);
    }

    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(element);
    observer.observe(element.firstElementChild);
    element.addEventListener('scroll', remember);
    element.addEventListener('wheel', panWithWheel, { passive: false });
    element.addEventListener('pointerdown', stopWheel);
    return () => {
      stopWheel();
      observer.disconnect();
      element.removeEventListener('scroll', remember);
      element.removeEventListener('wheel', panWithWheel);
      element.removeEventListener('pointerdown', stopWheel);
    };
  }, [initialPosition]);

  return (
    <>
      <div className="panorama" ref={viewport}>
        <div className={layer}>{children}</div>
      </div>
      <div className="scroll-indicator" ref={indicator} hidden aria-hidden="true">
        <div className="scroll-thumb" />
      </div>
    </>
  );
}
