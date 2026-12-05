import { useEffect, useRef, useState } from 'react';

export function usePriceBump(keyValue: string | number): { bumpCount: number; isBumping: boolean } {
  const [bumpCount, setBumpCount] = useState(0);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setBumpCount((c) => c + 1);
  }, [keyValue]);

  return { bumpCount, isBumping: bumpCount > 0 };
}
