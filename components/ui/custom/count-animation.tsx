"use client";

import { useEffect, useState } from "react";

interface CountAnimationProps {
  number: number;
  duration?: number;
}

export default function CountAnimation({ number, duration = 2000 }: CountAnimationProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    const startValue = 0;
    const endValue = number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const currentCount = Math.floor(startValue + (endValue - startValue) * progress);
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };

    requestAnimationFrame(animate);
  }, [number, duration]);

  return <span>{count.toLocaleString()}</span>;
}
