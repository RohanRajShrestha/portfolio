export interface Vec2 {
  x: number
  y: number
}

export const vec2 = {
  create(x = 0, y = 0): Vec2 {
    return { x, y }
  },
  zero(): Vec2 {
    return { x: 0, y: 0 }
  },
  clone(v: Vec2): Vec2 {
    return { x: v.x, y: v.y }
  },
  add(a: Vec2, b: Vec2): Vec2 {
    return { x: a.x + b.x, y: a.y + b.y }
  },
  sub(a: Vec2, b: Vec2): Vec2 {
    return { x: a.x - b.x, y: a.y - b.y }
  },
  scale(v: Vec2, s: number): Vec2 {
    return { x: v.x * s, y: v.y * s }
  },
  len(v: Vec2): number {
    return Math.sqrt(v.x * v.x + v.y * v.y)
  },
  lenSq(v: Vec2): number {
    return v.x * v.x + v.y * v.y
  },
  normalize(v: Vec2): Vec2 {
    const l = vec2.len(v)
    return l > 1e-8 ? { x: v.x / l, y: v.y / l } : vec2.zero()
  },
  dot(a: Vec2, b: Vec2): number {
    return a.x * b.x + a.y * b.y
  },
  lerp(a: Vec2, b: Vec2, t: number): Vec2 {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
    }
  },
  fromAngle(radians: number): Vec2 {
    return { x: Math.cos(radians), y: Math.sin(radians) }
  },
  /** Clockwise perpendicular: (x,y) → (-y, x) */
  perp(v: Vec2): Vec2 {
    return { x: -v.y, y: v.x }
  },
  dist(a: Vec2, b: Vec2): number {
    return vec2.len(vec2.sub(a, b))
  },
} as const
