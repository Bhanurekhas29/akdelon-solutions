// A number that counts up from 0 when it appears.
import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export default function CountUp({ value }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) { setShown(value); return; }
    const controls = animate(0, value, { duration: 0.9, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{shown}</>;
}
