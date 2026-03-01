import { useEffect, useRef } from 'react';

export function useKeyboard(
  onKeyDown?: (key: string) => void,
  onKeyUp?: (key: string) => void,
) {
  const downRef = useRef(onKeyDown);
  const upRef = useRef(onKeyUp);

  downRef.current = onKeyDown;
  upRef.current = onKeyUp;

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => downRef.current?.(e.key);
    const handleUp = (e: KeyboardEvent) => upRef.current?.(e.key);

    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, []);
}
