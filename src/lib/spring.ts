export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

export const SPRING_SNAPPY: SpringConfig = {
  stiffness: 340,
  damping: 26,
  mass: 1,
};

export const SPRING_ELASTIC: SpringConfig = {
  stiffness: 260,
  damping: 18,
  mass: 1,
};

export const SPRING_SILKY: SpringConfig = {
  stiffness: 180,
  damping: 24,
  mass: 1,
};

/**
 * Frame-rate-independent damped harmonic oscillator step.
 * Clamps dt internally so tab-switches never explode velocity.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  dt: number,
  config: SpringConfig = SPRING_SNAPPY
): SpringState {
  const safeDt = Math.min(0.032, Math.max(0.001, dt));
  const mass = config.mass ?? 1;
  const displacement = state.value - target;
  const springForce = -config.stiffness * displacement;
  const dampingForce = -config.damping * state.velocity;
  const acceleration = (springForce + dampingForce) / mass;

  const velocity = state.velocity + acceleration * safeDt;
  const value = state.value + velocity * safeDt;

  if (Math.abs(target - value) < 0.001 && Math.abs(velocity) < 0.001) {
    return { value: target, velocity: 0 };
  }

  return { value, velocity };
}

/** Smooth cubic-hermite interpolation [0, 1]. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Elastic overshoot ease for snappy UI motion-graphics reveals (ChatGPT/RDZN feel). */
export function easeOutBack(t: number, overshoot = 1.35): number {
  const c1 = overshoot;
  const c3 = c1 + 1;
  const u = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}
