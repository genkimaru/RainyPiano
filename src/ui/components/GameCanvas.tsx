import { useRef, useEffect, useState, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '@/config/constants';
import { useGameEngine } from '@/ui/hooks/useGameEngine';

interface GameCanvasProps {
  onReady?: (controls: ReturnType<typeof useGameEngine>) => void;
}

export function GameCanvas({ onReady }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controls = useGameEngine(canvasRef);
  const initDone = useRef(false);
  const [displayW, setDisplayW] = useState(CANVAS_WIDTH);
  const [displayH, setDisplayH] = useState(CANVAS_HEIGHT);

  useEffect(() => {
    if (!initDone.current) {
      initDone.current = true;
      controls.initEngine().then(() => {
        onReady?.(controls);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSize = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const availW = container.clientWidth;
    const availH = container.clientHeight;

    const scaleW = availW / CANVAS_WIDTH;
    const scaleH = availH / CANVAS_HEIGHT;
    const s = Math.min(1, scaleW, scaleH);

    setDisplayW(Math.floor(CANVAS_WIDTH * s));
    setDisplayH(Math.floor(CANVAS_HEIGHT * s));
  }, []);

  useEffect(() => {
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [updateSize]);

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center"
      style={{ width: '100%', height: '100%' }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="block rounded-lg shadow-2xl"
        style={{ width: displayW, height: displayH }}
      />
    </div>
  );
}
