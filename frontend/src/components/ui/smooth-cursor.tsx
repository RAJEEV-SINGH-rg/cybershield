import React, { useEffect, useRef, useState, FC, ReactNode } from 'react';

export interface SpringConfig {
  damping: number; // Controls how quickly the animation settles
  stiffness: number; // Controls the spring stiffness
  mass: number; // Controls the virtual mass of the animated object
  restDelta: number; // Controls the threshold at which animation is considered complete
}

const defaultSpringConfig: SpringConfig = {
  damping: 45,
  stiffness: 400,
  mass: 1,
  restDelta: 0.001,
};

export interface DefaultCursorSVGProps {
  isPointer?: boolean;
  isClicking?: boolean;
}

export function DefaultCursorSVG({ isPointer, isClicking }: DefaultCursorSVGProps) {
  return (
    <div
      className="relative will-change-transform transition-transform duration-120 ease-out"
      style={{
        transformOrigin: '4.5px 3.5px',
        transform: `${isClicking ? 'scale(0.85)' : isPointer ? 'scale(1.18)' : 'scale(1)'}`,
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: isPointer
            ? 'drop-shadow(0 0 10px rgba(250, 174, 51, 0.75)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.8))'
            : 'drop-shadow(0 2px 7px rgba(0, 0, 0, 0.75)) drop-shadow(0 1px 3px rgba(0, 0, 0, 0.6))',
        }}
      >
        {/* Main Cursor Arrow Body */}
        <path
          d="M4.5 3.5L10.5 20.5L13.5 13.5L20.5 10.5L4.5 3.5Z"
          fill={isPointer ? '#faae33' : '#f8fafc'}
          stroke="#09090b"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Inner Facet / Highlight for high contrast on both dark and light modes */}
        <path
          d="M6.2 6.2L10.3 17.5L12.5 12.5L17.5 10.3L6.2 6.2Z"
          fill={isPointer ? '#ffc366' : 'rgba(255, 255, 255, 0.45)'}
          opacity={isPointer ? 0.9 : 0.55}
        />
      </svg>
      {/* Dynamic Golden Halo Ring on Hovering Interactive Elements */}
      {isPointer && (
        <span
          className="absolute -top-1.5 -left-1.5 h-8 w-8 rounded-full border border-[#faae33] bg-[#faae33]/20 animate-ping pointer-events-none"
          style={{ animationDuration: '1.2s' }}
        />
      )}
    </div>
  );
}

export interface SmoothCursorProps {
  cursor?: (props: { isPointer: boolean; isClicking: boolean }) => ReactNode;
  springConfig?: SpringConfig;
}

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'select',
  'label',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="link"]',
  '.cursor-pointer',
  '[class*="cursor-pointer"]',
  '.btn-pill-ghost',
  '.btn-pill-primary',
  '[data-clickable="true"]',
].join(', ');

export const SmoothCursor: FC<SmoothCursorProps> = ({
  cursor,
  springConfig = defaultSpringConfig,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isOverTextInput, setIsOverTextInput] = useState(false);

  const isPointerRef = useRef(false);
  const isClickingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const isOverTextInputRef = useRef(false);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let targetX = -100;
    let targetY = -100;
    let posX = -100;
    let posY = -100;
    let velX = 0;
    let velY = 0;
    let rotation = 0;
    let targetRotation = 0;
    let lastTime = performance.now();
    let animId: number;

    const { damping, stiffness, mass } = springConfig;

    const checkElement = (target: EventTarget | null) => {
      if (!target) {
        return { interactive: false, textInput: false };
      }
      let el: Element | null = null;
      if (target instanceof Element) {
        el = target;
      } else if ((target as Node).parentElement) {
        el = (target as Node).parentElement;
      }

      if (!el) {
        return { interactive: false, textInput: false };
      }

      const textInput = Boolean(
        el.closest(
          'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="reset"]), textarea, [contenteditable="true"]'
        )
      );

      const interactive = !textInput && Boolean(el.closest(INTERACTIVE_SELECTOR));

      return { interactive, textInput };
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisibleRef.current) {
        posX = targetX;
        posY = targetY;
        velX = 0;
        velY = 0;
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      const { interactive, textInput } = checkElement(e.target);

      if (interactive !== isPointerRef.current) {
        isPointerRef.current = interactive;
        setIsPointer(interactive);
      }

      if (textInput !== isOverTextInputRef.current) {
        isOverTextInputRef.current = textInput;
        setIsOverTextInput(textInput);
      }
    };

    const onMouseDown = () => {
      isClickingRef.current = true;
      setIsClicking(true);
    };

    const onMouseUp = () => {
      isClickingRef.current = false;
      setIsClicking(false);
    };

    const onMouseEnter = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      posX = e.clientX;
      posY = e.clientY;
      velX = 0;
      velY = 0;
      isVisibleRef.current = true;
      setIsVisible(true);
    };

    const onMouseLeave = (e: MouseEvent) => {
      // Only hide if cursor completely exits the window viewport
      if (!e.relatedTarget && !(e as any).toElement) {
        isVisibleRef.current = false;
        setIsVisible(false);
      }
    };

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Spring physics calculation
      const forceX = -stiffness * (posX - targetX) - damping * velX;
      const forceY = -stiffness * (posY - targetY) - damping * velY;

      const accX = forceX / mass;
      const accY = forceY / mass;

      velX += accX * dt;
      velY += accY * dt;

      posX += velX * dt;
      posY += velY * dt;

      // Smooth subtle directional tilt based on horizontal velocity (-20 to +20 degrees)
      const speed = Math.sqrt(velX * velX + velY * velY);
      if (speed > 10) {
        const rawTilt = (velX / Math.max(speed, 1)) * 18;
        targetRotation = Math.max(-25, Math.min(25, rawTilt));
      } else {
        targetRotation = 0;
      }

      rotation += (targetRotation - rotation) * 0.15;

      if (cursorRef.current) {
        // Offset by -4.5px, -3.5px so arrow tip aligns exactly with click coordinates
        cursorRef.current.style.transform = `translate3d(${posX - 4.5}px, ${posY - 3.5}px, 0) rotate(${rotation}deg)`;
      }

      animId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('mouseleave', onMouseLeave);

    animId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseleave', onMouseLeave);
      cancelAnimationFrame(animId);
    };
  }, [springConfig]);

  const showCursor = isVisible && !isOverTextInput;

  return (
    <div
      ref={cursorRef}
      className="pointer-events-none fixed top-0 left-0 z-[99999999] will-change-transform transition-opacity duration-150 ease-out"
      style={{
        transform: 'translate3d(-100px, -100px, 0)',
        opacity: showCursor ? 1 : 0,
      }}
    >
      {cursor
        ? cursor({ isPointer, isClicking })
        : <DefaultCursorSVG isPointer={isPointer} isClicking={isClicking} />}
    </div>
  );
};
