"use client";

import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useState, useEffect, useRef } from "react";
import styles from "./OrbitLoader.module.css";

export default function OrbitLoader() {
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);

  // Motion value for the orbit angle
  const angle = useMotionValue(20);

  // Build the full transform string with counter-rotation
  const orbitTransform = useTransform(angle, (a) => {
    return `rotateY(${a}deg) translateZ(48px) rotateY(${-a}deg)`;
  });

  useEffect(() => {
    // Stop any existing animation
    animationRef.current?.stop();

    if (isPlaying) {
      // Normalize to 0-360
      const current = ((angle.get() % 360) + 360) % 360;
      angle.set(current);

      animationRef.current = animate(angle, current + 360, {
        duration: 1.2,
        ease: "linear",
        repeat: Infinity,
        repeatType: "loop",
      });
    } else {
      // Animate to resting position at 20 degrees
      const current = ((angle.get() % 360) + 360) % 360;
      let target = 20;

      // Find shortest path
      if (current > 200) {
        target = 380;
      }

      animationRef.current = animate(angle, target, {
        duration: 0.5,
        ease: [0.4, 0, 0.2, 1],
      });
    }

    return () => {
      animationRef.current?.stop();
    };
  }, [isPlaying, angle]);

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        {/* Globe SVG */}
        <motion.svg
          viewBox="0 0 128 128"
          xmlns="http://www.w3.org/2000/svg"
          className={styles.globe}
        >
          <title>Globe</title>
          {/* Outer background circle */}
          <circle cx="64" cy="64" r="36" fill="var(--background)" />

          {/* Middle ring with stroke */}
          <motion.circle
            cx="64"
            cy="64"
            r="26"
            fill="var(--background)"
            stroke="var(--orange-ring)"
            strokeWidth={6}
            animate={{
              strokeDasharray: isPlaying ? "2 4" : "2 0",
            }}
            transition={{
              duration: 0.4,
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              transformOrigin: "50% 50%",
              transformBox: "fill-box",
            }}
          />

          {/* Inner filled circle */}
          <motion.circle
            cx="64"
            cy="64"
            r="16"
            fill="var(--orange)"
            style={{
              transformOrigin: "50% 50%",
              transformBox: "fill-box",
            }}
          />
        </motion.svg>

        {/* Orbiting element */}
        <motion.div
          className={styles.orbit}
          style={{ transform: orbitTransform }}
          data-loaded={isPlaying}
        >
          <div className={styles.bg} />
          <div className={styles.mg} />
          <div className={styles.fg} />
        </motion.div>
      </div>

      <button
        className={styles.button}
        type="button"
        onClick={() => setIsPlaying(!isPlaying)}
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
    </div>
  );
}
