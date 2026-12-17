import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const KEYFRAMES_ID = 'aila-fall-keyframes';

/**
 * Web-only lightweight background (no Reanimated / worklets).
 * Avoids pulling the native animation stack into the first-paint path.
 */
export function AnimatedTreeBackground() {
  const leaves = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: `${((i * 37) % 100)}%`,
        delay: `${(i % 5) * 0.8}s`,
        duration: `${10 + (i % 4) * 2.5}s`,
        size: 7 + (i % 4) * 3,
        opacity: 0.22 + (i % 4) * 0.08,
      })),
    []
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.getElementById(KEYFRAMES_ID)) return;
    const style = document.createElement('style');
    style.id = KEYFRAMES_ID;
    style.textContent = `
      @keyframes aila-fall {
        0% { transform: translate3d(0,-12%,0) rotate(0deg); opacity: 0; }
        12% { opacity: 0.65; }
        85% { opacity: 0.3; }
        100% { transform: translate3d(14px, ${height + 48}px, 0) rotate(170deg); opacity: 0; }
      }
      .aila-leaf {
        position: absolute;
        top: -24px;
        border-radius: 2px;
        background: #D4AF37;
        animation-name: aila-fall;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        will-change: transform, opacity;
        pointer-events: none;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          className="aila-leaf"
          style={{
            left: leaf.left,
            width: leaf.size,
            height: leaf.size,
            opacity: leaf.opacity,
            animationDuration: leaf.duration,
            animationDelay: leaf.delay,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: '#0A1628',
  },
  glowTop: {
    position: 'absolute',
    top: -height * 0.15,
    left: width * 0.15,
    width: width * 0.7,
    height: height * 0.45,
    borderRadius: height,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -height * 0.2,
    right: -width * 0.1,
    width: width * 0.6,
    height: height * 0.5,
    borderRadius: height,
    backgroundColor: 'rgba(90, 140, 180, 0.1)',
  },
});

export default AnimatedTreeBackground;
