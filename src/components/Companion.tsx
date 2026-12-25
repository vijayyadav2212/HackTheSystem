'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { completed, useGame } from '@/store/game';
import { useCompanion } from '@/store/companion';

type Point = { x: number; y: number };

function clampPosition(point: Point, width: number, height: number): Point {
  const margin = 8;
  return {
    x: Math.min(Math.max(margin, point.x), Math.max(margin, window.innerWidth - width - margin)),
    y: Math.min(Math.max(margin, point.y), Math.max(margin, window.innerHeight - height - margin)),
  };
}

function greeting(pathname: string) {
  if (pathname === '/') return { mood: 'ready' as const, message: 'Welcome, operator! Ready to start your first mission?' };
  if (pathname.startsWith('/terminal/')) return { mood: 'working' as const, message: 'Operation live. Type help and I will guide you.' };
  if (pathname === '/dashboard') return { mood: 'ready' as const, message: 'Welcome back. Your next operation is waiting.' };
  if (pathname === '/missions') return { mood: 'ready' as const, message: 'Pick an operation. I will join you in the terminal.' };
  if (pathname === '/profile') return { mood: 'ready' as const, message: 'Operator record loaded. Keep climbing the ranks.' };
  return { mood: 'ready' as const, message: 'Standing by, operator. Where to next?' };
}

export default function Companion() {
  const pathname = usePathname();
  const { message, mood, setStatus } = useCompanion();
  const history = useGame(state => state.history);
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [position, setPosition] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const dockRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const progress = completed(history).size;

  useEffect(() => {
    setMounted(true);
    setStatus(greeting(pathname));
  }, [pathname, setStatus]);

  useEffect(() => {
    const placeAtDefault = () => {
      const rect = dockRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPosition(clampPosition({
        x: window.innerWidth - rect.width - 16,
        y: window.innerHeight - rect.height - 16,
      }, rect.width, rect.height));
    };
    const keepOnScreen = () => {
      const rect = dockRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPosition(current => clampPosition(current ?? { x: rect.left, y: rect.top }, rect.width, rect.height));
    };
    const frame = requestAnimationFrame(placeAtDefault);
    window.addEventListener('resize', keepOnScreen);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', keepOnScreen);
    };
  }, []);

  useEffect(() => {
    const rect = dockRef.current?.getBoundingClientRect();
    if (position && rect) setPosition(clampPosition(position, rect.width, rect.height));
  }, [expanded]);

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || !dockRef.current) return;
    if (event.target instanceof Element && event.target.closest('button, a, input')) return;
    const rect = dockRef.current.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    setPosition({ x: rect.left, y: rect.top });
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    const rect = dockRef.current?.getBoundingClientRect();
    if (!drag || drag.pointerId !== event.pointerId || !rect) return;
    setPosition(clampPosition({
      x: event.clientX - drag.offsetX,
      y: event.clientY - drag.offsetY,
    }, rect.width, rect.height));
  }

  function stopDrag(event: PointerEvent<HTMLElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, Point> = {
      ArrowUp: { x: 0, y: -24 },
      ArrowDown: { x: 0, y: 24 },
      ArrowLeft: { x: -24, y: 0 },
      ArrowRight: { x: 24, y: 0 },
    };
    const move = moves[event.key];
    const rect = dockRef.current?.getBoundingClientRect();
    if (!move || !rect) return;
    event.preventDefault();
    setPosition(clampPosition({
      x: rect.left + move.x,
      y: rect.top + move.y,
    }, rect.width, rect.height));
  }

  return (
    <aside
      ref={dockRef}
      className={`companion-dock companion--${mood} ${expanded ? '' : 'companion-dock--compact'} ${dragging ? 'companion-dock--dragging' : ''}`}
      aria-label="ORBIT AI companion"
      style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      <div className="companion-header">
        <div
          className="companion-drag-handle"
          role="button"
          tabIndex={0}
          aria-label="Move ORBIT companion. Drag it or use the arrow keys."
          onKeyDown={moveWithKeyboard}
        >
          <p className="hud-label">  Hi!  I'M ORBIT...</p>
          {/* <span className="companion-drag-hint">⠿ MOVE</span> */}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-widest text-mute">online</span>
          <button
            type="button"
            className="companion-toggle"
            aria-label={expanded ? 'Minimize ORBIT companion' : 'Expand ORBIT companion'}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >{expanded ? '−' : '+'}</button>
        </div>
      </div>
      <div className="companion-arena">
        <div key={message} className="companion-caption" aria-live="polite" aria-atomic="true">{message}</div>
        <div className="companion-orbit" />
        <div className="companion-orbit companion-orbit--outer" />
        <div className="companion-floor" />
        <div className="companion-model" aria-hidden="true">
          <div className="companion-antenna" />
          <div className="companion-head">
            <div className="companion-eyes"><span /><span /></div>
            <div className="companion-mouth" />
          </div>
          <div className="companion-body"><span className="companion-core" /></div>
          <div className="companion-arm companion-arm--left" />
          <div className="companion-arm companion-arm--right" />
        </div>
      </div>
      {expanded && <div className="companion-progress">
        <span>Campaign</span>
        <span className="text-[var(--companion-color)]">{mounted ? `${progress}/5` : '--/5'}</span>
        <div className="companion-progress-track"><span style={{ width: `${mounted ? progress * 20 : 0}%` }} /></div>
      </div>}
    </aside>
  );
}
