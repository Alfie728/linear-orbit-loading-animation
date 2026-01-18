"use client";

import { motion, useMotionValue, useTransform, useAnimate } from "motion/react";
import { useState, useEffect } from "react";
import styles from "./OrbitLoader.module.css";

// Animation constants
const RESTING_ANGLE = 330;
const FULL_ROTATION = 360;
const ORBIT_RADIUS = 48;
const ORBIT_DURATION = 1.2;
const RING_SPIN_DURATION = 1.5;
const INNER_CIRCLE_TRANSITION_DURATION = 0.4;
const ORBITING_CIRCLE_TRANSITION_DURATION = 1.5;
const MIN_STOP_DURATION = 0.3;
const EASE_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

// Scale constants for depth effect
const SCALE_MIN = 0.75;
const SCALE_MAX = 1.15;

// SVG constants
const SVG_SIZE = 128;
const SVG_CENTER = SVG_SIZE / 2;
const OUTER_CIRCLE_RADIUS = 36;
const RING_RADIUS = 26;
const RING_STROKE_WIDTH = 6;
const INNER_CIRCLE_RADIUS = 16;

// Stroke dasharray values
const STROKE_DASH_PLAYING = "2 4.09";
const STROKE_DASH_STOPPED = "2 0";

export default function OrbitLoader() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [scope, animate] = useAnimate();
  const angle = useMotionValue(RESTING_ANGLE);
  const orbitTransform = useTransform(angle, (a) => {
    // Calculate scale based on depth (cos of angle)
    const radians = (a * Math.PI) / 180;
    const cosValue = Math.cos(radians);
    const scale = SCALE_MIN + ((cosValue + 1) / 2) * (SCALE_MAX - SCALE_MIN);

    return `rotateY(${a}deg) translateZ(${ORBIT_RADIUS}px) rotateY(${-a}deg) scale(${scale})`;
  });

  useEffect(() => {
    if (isPlaying) {
      // Normalize current angle
      const current = ((angle.get() % FULL_ROTATION) + FULL_ROTATION) % FULL_ROTATION;
      angle.set(current);

      const runOrbit = async () => {
        while (true) {
          const start = angle.get();
          await animate(angle, start + FULL_ROTATION, {
            duration: ORBIT_DURATION,
            ease: "linear",
          });
        }
      };
      runOrbit();
    } else {
      // Get actual current angle and normalize
      const current = ((angle.get() % FULL_ROTATION) + FULL_ROTATION) % FULL_ROTATION;
      angle.set(current);

      // Always go forward to the next resting position
      const target = current <= RESTING_ANGLE
        ? RESTING_ANGLE
        : RESTING_ANGLE + FULL_ROTATION;

      // Calculate duration based on distance
      const distance = target - current;
      const duration = Math.max(MIN_STOP_DURATION, (distance / FULL_ROTATION) * ORBIT_DURATION);

      animate(angle, target, { duration: ORBITING_CIRCLE_TRANSITION_DURATION, ease: EASE_OUT });
    }
  }, [isPlaying, animate, angle]);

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
                duration: INNER_CIRCLE_TRANSITION_DURATION,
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
            animate={{
              scale: hasPlayed && !isPlaying ? 1 : 0,
            }}
            transition={{
              duration: ORBITING_CIRCLE_TRANSITION_DURATION,
              ease: EASE_OUT,
            }}
            style={{
              transformOrigin: "50% 50%",
              transformBox: "fill-box",
            }}
          />
        </motion.svg>

        {/* Orbiting element */}
        <motion.div
          ref={scope}
          className={styles.orbit}
          style={{ transform: orbitTransform }}
          data-loaded={isPlaying}
        >
          <div className={styles.bg} />
          <motion.div
            className={styles.mg}
            animate={{
              backgroundColor: hasPlayed && !isPlaying ? "#6b9bd2" : "#f5a3b5",
            }}
            transition={{
              duration: ORBITING_CIRCLE_TRANSITION_DURATION,
              ease: EASE_OUT,
            }}
          />
          <motion.div
            className={styles.fg}
            animate={{
              scale: hasPlayed && !isPlaying ? 0 : 1,
            }}
            transition={{
              duration: ORBITING_CIRCLE_TRANSITION_DURATION,
              ease: EASE_OUT,
            }}
          />
        </motion.div>
      </div>

      <button
        className={styles.button}
        type="button"
        onClick={() => {
          if (!isPlaying) setHasPlayed(true);
          setIsPlaying(!isPlaying);
        }}
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
    </div>
  );
}
