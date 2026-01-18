"use client";

import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useState, useEffect, useRef } from "react";
import styles from "./OrbitLoader.module.css";

// Animation constants
const RESTING_ANGLE = 340;
const FULL_ROTATION = 360;
const ORBIT_RADIUS = 48;
const ORBIT_DURATION = 1.2;
const RING_SPIN_DURATION = 8;
const TRANSITION_DURATION = 0.4;
const MIN_STOP_DURATION = 0.3;
const EASE_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

// SVG constants
const SVG_SIZE = 128;
const SVG_CENTER = SVG_SIZE / 2;
const OUTER_CIRCLE_RADIUS = 36;
const RING_RADIUS = 26;
const RING_STROKE_WIDTH = 6;
const INNER_CIRCLE_RADIUS = 16;

// Stroke dasharray values
const STROKE_DASH_PLAYING = "2 4";
const STROKE_DASH_STOPPED = "2 0";

export default function OrbitLoader() {
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);

  // Motion value for the orbit angle
  const angle = useMotionValue(RESTING_ANGLE);

  // Build the full transform string with counter-rotation
  const orbitTransform = useTransform(angle, (a) => {
    return `rotateY(${a}deg) translateZ(${ORBIT_RADIUS}px) rotateY(${-a}deg)`;
  });

  useEffect(() => {
    // Stop any existing animation
    animationRef.current?.stop();

    if (isPlaying) {
      // Normalize to 0-360
      const current = ((angle.get() % FULL_ROTATION) + FULL_ROTATION) % FULL_ROTATION;
      angle.set(current);

      animationRef.current = animate(angle, current + FULL_ROTATION, {
        duration: ORBIT_DURATION,
        ease: "linear",
        repeat: Infinity,
        repeatType: "loop",
      });
    } else {
      // Animate to resting position, always moving forward
      const current = ((angle.get() % FULL_ROTATION) + FULL_ROTATION) % FULL_ROTATION;
      angle.set(current);

      // Always go forward to the next resting position
      const target = current <= RESTING_ANGLE
        ? RESTING_ANGLE
        : RESTING_ANGLE + FULL_ROTATION;

      // Calculate duration based on distance (maintain similar speed)
      const distance = target - current;
      const duration = Math.max(MIN_STOP_DURATION, (distance / FULL_ROTATION) * ORBIT_DURATION);

      animationRef.current = animate(angle, target, {
        duration,
        ease: EASE_OUT,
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
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          xmlns="http://www.w3.org/2000/svg"
          className={styles.globe}
        >
          <title>Globe</title>
          {/* Outer background circle */}
          <circle cx={SVG_CENTER} cy={SVG_CENTER} r={OUTER_CIRCLE_RADIUS} fill="var(--background)" />

          {/* Middle ring with stroke */}
          <motion.circle
            cx={SVG_CENTER}
            cy={SVG_CENTER}
            r={RING_RADIUS}
            fill="var(--background)"
            stroke="var(--orange-ring)"
            strokeWidth={RING_STROKE_WIDTH}
            animate={{
              strokeDasharray: isPlaying ? STROKE_DASH_PLAYING : STROKE_DASH_STOPPED,
              rotate: isPlaying ? FULL_ROTATION : 0,
            }}
            transition={{
              strokeDasharray: {
                duration: TRANSITION_DURATION,
                ease: EASE_OUT,
              },
              rotate: {
                duration: RING_SPIN_DURATION,
                ease: "linear",
                repeat: Infinity,
              },
            }}
            style={{
              transformOrigin: "50% 50%",
              transformBox: "fill-box",
            }}
          />

          {/* Inner filled circle */}
          <motion.circle
            cx={SVG_CENTER}
            cy={SVG_CENTER}
            r={INNER_CIRCLE_RADIUS}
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
