import { useState, useRef, useCallback } from 'react';

/**
 * A hook that enables click-and-drag horizontal scrolling on a container.
 */
export function useDraggableScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [isDown, setIsDown] = useState(false);
  const [activeDrag, setActiveDrag] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    setIsDown(true);
    setStartX(e.pageX - ref.current.offsetLeft);
    setScrollLeft(ref.current.scrollLeft);
  }, []);

  const stopDragging = useCallback(() => {
    if (ref.current) {
      ref.current.classList.remove('active');
      ref.current.style.scrollBehavior = 'smooth';
    }
    setIsDown(false);
    setTimeout(() => setActiveDrag(false), 50); // Small delay to prevent accidental click after drag
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDown || !ref.current) return;
    
    const x = e.pageX - ref.current.offsetLeft;
    const walk = (x - startX);
    
    // Threshold: Only activate "Drag Mode" if moved more than 5px
    if (Math.abs(walk) > 5) {
      if (!activeDrag) {
        setActiveDrag(true);
        ref.current.classList.add('active');
        ref.current.style.scrollBehavior = 'auto';
      }
      e.preventDefault();
      ref.current.scrollLeft = scrollLeft - walk;
    }
  }, [isDown, startX, scrollLeft, activeDrag]);

  return {
    ref,
    onMouseDown,
    onMouseLeave: stopDragging,
    onMouseUp: stopDragging,
    onMouseMove,
    isDragging: activeDrag,
  };
}
