import { Vector3 } from 'three';

export const DEG = Math.PI / 180;
export const PITCH_MIN = 10 * DEG;
export const PITCH_MAX = 68 * DEG;

/**
 * An orthographic viewpoint. `c` points from the scene to the camera.
 *
 * Because the projection is orthographic, moving a point along `c` does not change
 * where it is on the screen. All the "impossible" physics follows from that one fact.
 */
export class View {
  readonly c = new Vector3();
  readonly right = new Vector3();
  readonly up = new Vector3();
  /** Horizontal unit vector that reads as "up the screen". */
  readonly ahead = new Vector3();
  constructor(public yaw = 0, public pitch = 0.5) { this.set(yaw, pitch); }

  set(yaw: number, pitch: number): this {
    this.yaw = yaw; this.pitch = pitch;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
    this.c.set(sy * cp, sp, cy * cp);
    this.right.set(cy, 0, -sy);
    this.ahead.set(-sy, 0, -cy);
    this.up.set(-sy * sp, cp, -cy * sp);
    return this;
  }

  /** Distance between two points as it appears on the screen, in world units. */
  screenDistance(a: Vector3, b: Vector3): number {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    return Math.hypot(
      dx * this.right.x + dy * this.right.y + dz * this.right.z,
      dx * this.up.x + dy * this.up.y + dz * this.up.z,
    );
  }

  /**
   * Slide a point along the line of sight to height y. Two points that look the same
   * on the screen give the same result. A level platform keeps its true shape here, so
   * walking between "touching" platforms becomes ordinary walking on a plane.
   */
  ground(p: Vector3, y: number, out = new Vector3()): Vector3 {
    const k = (y - p.y) / this.c.y;
    return out.set(p.x + this.c.x * k, y, p.z + this.c.z * k);
  }
}

export function viewFor(high: Vector3, low: Vector3): { yaw: number; pitch: number } {
  const dx = high.x - low.x, dy = high.y - low.y, dz = high.z - low.z;
  return { yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}
