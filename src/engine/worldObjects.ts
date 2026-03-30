import type { Vec2 } from './vec2'
import { vec2 } from './vec2'

/* ═══════════════════════════════
   World Objects — portfolio items
   placed in the game world
   ═══════════════════════════════
   Maps portfolio sections to physical
   world objects with proximity detection:
   
   • Projects   → Buildings / billboards
   • Skills     → Collectible orbs
   • Experience → Milestone markers
   • Contact    → Destination hub
   ═══════════════════════════════ */

/* ── Object categories ── */

export type WorldObjectKind = 'project' | 'skill' | 'milestone' | 'contact'

/* ── Base world object ── */

export interface WorldObject {
  id: string
  kind: WorldObjectKind
  position: Vec2
  /** Radius in px for proximity trigger */
  triggerRadius: number
  /** Display label shown on approach */
  label: string
}

/* ── Project building ── */

export interface ProjectBuilding extends WorldObject {
  kind: 'project'
  title: string
  description: string
  tags: string[]
  image: string
  github: string
  live: string
  /** Building visual style */
  floors: number
  hue: number
}

/* ── Skill collectible ── */

export interface SkillCollectible extends WorldObject {
  kind: 'skill'
  skillName: string
  color: string
  iconName: string
  /** Whether the player has "collected" it this session */
  collected: boolean
}

/* ── Experience milestone ── */

export interface MilestoneMarker extends WorldObject {
  kind: 'milestone'
  stat: string
  value: string
}

/* ── Contact hub ── */

export interface ContactHub extends WorldObject {
  kind: 'contact'
  heading: string
  text: string
  email: string
  location: string
  phone: string
  github: string
  linkedin: string
}

/* ── Union ── */

export type AnyWorldObject =
  | ProjectBuilding
  | SkillCollectible
  | MilestoneMarker
  | ContactHub

/* ═══════════════════════════════
   Proximity detection
   ═══════════════════════════════ */

export interface ProximityResult {
  object: AnyWorldObject
  distance: number
}

/**
 * Find all world objects within trigger range of `pos`.
 * Returns them sorted by distance (closest first).
 */
export function findNearbyObjects(
  pos: Vec2,
  objects: AnyWorldObject[],
): ProximityResult[] {
  const results: ProximityResult[] = []
  for (const obj of objects) {
    const d = vec2.len(vec2.sub(pos, obj.position))
    if (d <= obj.triggerRadius) {
      results.push({ object: obj, distance: d })
    }
  }
  results.sort((a, b) => a.distance - b.distance)
  return results
}

/**
 * Find the single closest object within trigger range.
 */
export function findClosestObject(
  pos: Vec2,
  objects: AnyWorldObject[],
): ProximityResult | null {
  const nearby = findNearbyObjects(pos, objects)
  return nearby.length > 0 ? nearby[0] : null
}

/* ═══════════════════════════════
   Helpers
   ═══════════════════════════════ */

function seeded(n: number): number {
  return ((n * 9301 + 49297) % 233280) / 233280
}

/* ── Project hue palette ── */
const PROJECT_HUES = [210, 340, 160, 30, 270, 50]

/**
 * Generate all world objects for the current terrain.
 * Places them in a ring around the map center so
 * they're accessible from any environment.
 */
export function generateWorldObjects(
  worldW: number,
  worldH: number,
  projects: Array<{ title: string; description: string; tags: string[]; image: string; github: string; live: string }>,
  skills: Array<{ name: string; color: string; icon: string }>,
  stats: Array<{ label: string; value: string }>,
  contact: { heading: string; text: string; email: string; location: string; phone: string; github: string; linkedin: string },
): AnyWorldObject[] {
  const hw = worldW / 2
  const hh = worldH / 2
  const all: AnyWorldObject[] = []

  /* ── Projects → buildings at strategic positions ── */
  const projPositions = [
    { x: -hw * 0.55, y: -hh * 0.40 },
    { x:  hw * 0.50, y: -hh * 0.35 },
    { x: -hw * 0.50, y:  hh * 0.35 },
    { x:  hw * 0.55, y:  hh * 0.40 },
    { x: -hw * 0.10, y: -hh * 0.60 },
    { x:  hw * 0.10, y:  hh * 0.60 },
  ]

  projects.forEach((proj, i) => {
    const pos = projPositions[i % projPositions.length]
    all.push({
      id: `proj-${i}`,
      kind: 'project',
      position: { x: pos.x, y: pos.y },
      triggerRadius: 130,
      label: proj.title,
      title: proj.title,
      description: proj.description,
      tags: proj.tags,
      image: proj.image,
      github: proj.github,
      live: proj.live,
      floors: 3 + (i % 4),
      hue: PROJECT_HUES[i % PROJECT_HUES.length],
    } satisfies ProjectBuilding)
  })

  /* ── Skills → collectibles scattered around mid-radius ── */
  const skillCount = skills.length
  skills.forEach((skill, i) => {
    const angle = (i / skillCount) * Math.PI * 2 - Math.PI / 2
    const radiusX = hw * (0.25 + seeded(i * 3 + 70) * 0.2)
    const radiusY = hh * (0.25 + seeded(i * 3 + 71) * 0.2)
    all.push({
      id: `skill-${i}`,
      kind: 'skill',
      position: {
        x: Math.cos(angle) * radiusX,
        y: Math.sin(angle) * radiusY,
      },
      triggerRadius: 70,
      label: skill.name,
      skillName: skill.name,
      color: skill.color,
      iconName: skill.icon,
      collected: false,
    } satisfies SkillCollectible)
  })

  /* ── Experience milestones → along a path from center outward ── */
  stats.forEach((stat, i) => {
    const angle = (i / stats.length) * Math.PI * 2 + Math.PI / 4
    const r = hw * 0.15 + i * hw * 0.12
    all.push({
      id: `mile-${i}`,
      kind: 'milestone',
      position: {
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r * (hh / hw),
      },
      triggerRadius: 90,
      label: `${stat.value} ${stat.label}`,
      stat: stat.label,
      value: stat.value,
    } satisfies MilestoneMarker)
  })

  /* ── Contact → destination hub near center ── */
  all.push({
    id: 'contact-hub',
    kind: 'contact',
    position: { x: 0, y: 0 },
    triggerRadius: 120,
    label: 'Contact',
    heading: contact.heading,
    text: contact.text,
    email: contact.email,
    location: contact.location,
    phone: contact.phone,
    github: contact.github,
    linkedin: contact.linkedin,
  } satisfies ContactHub)

  return all
}
