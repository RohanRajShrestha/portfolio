import { useState, useEffect, useRef, useCallback } from 'react'
import { useFeatureMode } from '../contexts/FeatureModeContext'
import './CarMode.css'

/* ═══ CONFIG ═══ */
const FRICTION = 0.96
const BRAKE_FRICTION = 0.9
const TURN_SPEED = 3.2
const PARK_DWELL_MS = 3000          // 3 seconds in zone to park
const PARK_ZONE_RADIUS = 80         // px proximity for auto-park
const COLLECT_RADIUS = 35           // px for gem pickup

const SECTIONS = [
  { id: 'home', label: '🏠 Home' },
  { id: 'about', label: '👤 About' },
  { id: 'projects', label: '💼 Projects' },
  { id: 'gitstats', label: '📊 Git Stats' },
  { id: 'contact', label: '📬 Contact' },
]

/* ═══ CAR DATA ═══ */
const CAR_COLORS = [
  { name: 'Red',    base: '#e74c3c', dark: '#c0392b', darker: '#a93226' },
  { name: 'Blue',   base: '#3498db', dark: '#2980b9', darker: '#1f6fa3' },
  { name: 'Green',  base: '#2ecc71', dark: '#27ae60', darker: '#1e8449' },
  { name: 'Yellow', base: '#f1c40f', dark: '#d4ac0d', darker: '#b7950b' },
  { name: 'Purple', base: '#9b59b6', dark: '#8e44ad', darker: '#6c3483' },
  { name: 'Black',  base: '#2c3e50', dark: '#1a252f', darker: '#0d1318' },
  { name: 'White',  base: '#ecf0f1', dark: '#bdc3c7', darker: '#95a5a6' },
  { name: 'Orange', base: '#e67e22', dark: '#d35400', darker: '#a04000' },
]

interface CarTypeData {
  name: string; icon: string; desc: string
  accel: number; maxSpd: number; handling: string
  roofW: number; roofH: number; bodyR: string
  bodyW: number; bodyH: number; wheelSize: number
  features: string[]
}

const CAR_TYPES: CarTypeData[] = [
  { name: 'Sedan', icon: '🚗', desc: 'Balanced all-rounder', accel: 0.15, maxSpd: 6, handling: 'Good',
    roofW: 22, roofH: 16, bodyR: '6px 12px 8px 6px', bodyW: 54, bodyH: 24, wheelSize: 10,
    features: ['door-line'] },
  { name: 'Sports', icon: '🏎️', desc: 'Lightning fast', accel: 0.22, maxSpd: 9, handling: 'Sharp',
    roofW: 16, roofH: 12, bodyR: '4px 16px 12px 4px', bodyW: 58, bodyH: 20, wheelSize: 9,
    features: ['spoiler', 'splitter', 'vent'] },
  { name: 'SUV', icon: '🚙', desc: 'Steady cruiser', accel: 0.12, maxSpd: 5, handling: 'Smooth',
    roofW: 28, roofH: 20, bodyR: '8px 10px 6px 8px', bodyW: 56, bodyH: 28, wheelSize: 12,
    features: ['rack', 'bullbar'] },
  { name: 'Truck', icon: '🛻', desc: 'Heavy hauler', accel: 0.08, maxSpd: 3.5, handling: 'Wide',
    roofW: 14, roofH: 16, bodyR: '4px 6px 6px 4px', bodyW: 60, bodyH: 26, wheelSize: 13,
    features: ['bed', 'step'] },
]

/* ═══ ENVIRONMENTS ═══ */
interface EnvTheme {
  name: string; icon: string; key: string; desc: string
  roadColor: string; roadBorder: string; bgGrad: string
  groundTex: string; ambientColor: string
}

const ENVIRONMENTS: EnvTheme[] = [
  { name: 'City', key: 'city', icon: '🏙️', desc: 'Roads, traffic lights, buildings',
    roadColor: '#333', roadBorder: '#ffeb3b',
    bgGrad: 'linear-gradient(180deg, rgba(20,20,40,0.12) 0%, rgba(50,50,80,0.06) 100%)',
    groundTex: 'repeating-linear-gradient(90deg, transparent 0px, transparent 58px, rgba(255,235,59,0.12) 58px, rgba(255,235,59,0.12) 62px)',
    ambientColor: 'rgba(255,200,100,0.04)' },
  { name: 'Mountain', key: 'mountain', icon: '🏔️', desc: 'Sloped terrain, cliffs, rocky',
    roadColor: '#4a4a4a', roadBorder: '#8bc34a',
    bgGrad: 'linear-gradient(180deg, rgba(100,180,255,0.1) 0%, rgba(34,139,34,0.06) 100%)',
    groundTex: 'repeating-linear-gradient(135deg, transparent 0px, transparent 20px, rgba(34,139,34,0.06) 20px, rgba(34,139,34,0.06) 21px)',
    ambientColor: 'rgba(100,200,100,0.03)' },
  { name: 'Valley', key: 'valley', icon: '🌄', desc: 'Rivers, bridges, sunset tones',
    roadColor: '#5a4a3a', roadBorder: '#a1887f',
    bgGrad: 'linear-gradient(180deg, rgba(255,200,100,0.1) 0%, rgba(139,119,101,0.06) 100%)',
    groundTex: 'repeating-linear-gradient(45deg, transparent 0px, transparent 30px, rgba(139,119,101,0.05) 30px, rgba(139,119,101,0.05) 31px)',
    ambientColor: 'rgba(200,160,100,0.04)' },
  { name: 'Village', key: 'village', icon: '🏡', desc: 'Mud roads, huts, warm rustic',
    roadColor: '#6d5c4a', roadBorder: '#66bb6a',
    bgGrad: 'linear-gradient(180deg, rgba(100,200,100,0.08) 0%, rgba(139,90,43,0.05) 100%)',
    groundTex: 'repeating-linear-gradient(90deg, transparent 0px, transparent 40px, rgba(100,180,80,0.05) 40px, rgba(100,180,80,0.05) 42px)',
    ambientColor: 'rgba(100,180,80,0.03)' },
  { name: 'Hills', key: 'hills', icon: '⛰️', desc: 'Hilly terrain, curved roads',
    roadColor: '#4e6b5a', roadBorder: '#81c784',
    bgGrad: 'linear-gradient(180deg, rgba(80,160,120,0.1) 0%, rgba(60,100,80,0.06) 100%)',
    groundTex: 'repeating-conic-gradient(rgba(80,160,120,0.04) 0deg 10deg, transparent 10deg 20deg)',
    ambientColor: 'rgba(80,160,120,0.04)' },
  { name: 'Plains', key: 'plains', icon: '🌾', desc: 'Open grasslands, calm paths',
    roadColor: '#7a7a5a', roadBorder: '#dce775',
    bgGrad: 'linear-gradient(180deg, rgba(220,200,100,0.08) 0%, rgba(180,180,100,0.04) 100%)',
    groundTex: 'repeating-linear-gradient(0deg, transparent 0px, transparent 50px, rgba(200,200,100,0.04) 50px, rgba(200,200,100,0.04) 51px)',
    ambientColor: 'rgba(200,200,100,0.03)' },
  { name: 'Swamp', key: 'swamp', icon: '🌿', desc: 'Fog, water patches, slow feel',
    roadColor: '#3a4a3a', roadBorder: '#689f38',
    bgGrad: 'linear-gradient(180deg, rgba(60,80,40,0.12) 0%, rgba(40,60,30,0.07) 100%)',
    groundTex: 'repeating-linear-gradient(60deg, transparent 0px, transparent 25px, rgba(60,100,40,0.06) 25px, rgba(60,100,40,0.06) 27px)',
    ambientColor: 'rgba(60,100,40,0.05)' },
]

/* ═══ GAME MODES — Isolated ═══ */
type GameMode = 'explore' | 'parking' | 'collect'
const GAME_MODES: { id: GameMode; name: string; icon: string; desc: string; objective: string }[] = [
  { id: 'explore', name: 'Free Roam',  icon: '🌍', desc: 'Drive freely & explore', objective: 'No objectives — just enjoy the ride!' },
  { id: 'parking', name: 'Parking',    icon: '🅿️', desc: 'Park at every section',  objective: 'Park at all 5 spots to complete' },
  { id: 'collect', name: 'Collector',  icon: '💎', desc: 'Collect all gems',        objective: 'Collect every gem to complete' },
]

/* ═══ SVG ENVIRONMENT SCENE PREVIEWS ═══ */
function EnvSceneSVG({ envKey }: { envKey: string }) {
  switch (envKey) {
    case 'city': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#12122e"/>
        <path d="M0,20v36h16V14h4v42h14V22h4v34h16V10h4v46h14V18h4v38h16V12h4v44h14V22h4v34h14V20h4v36" fill="#222250"/>
        <g fill="#ffeb3b" opacity=".45">
          <rect x="5" y="22" width="2" height="2" rx=".3"/><rect x="10" y="30" width="2" height="2" rx=".3"/>
          <rect x="22" y="26" width="2" height="2" rx=".3"/><rect x="38" y="14" width="2" height="2" rx=".3"/>
          <rect x="42" y="26" width="2" height="2" rx=".3"/><rect x="56" y="22" width="2" height="2" rx=".3"/>
          <rect x="60" y="34" width="2" height="2" rx=".3"/><rect x="74" y="16" width="2" height="2" rx=".3"/>
          <rect x="78" y="28" width="2" height="2" rx=".3"/><rect x="92" y="24" width="2" height="2" rx=".3"/>
          <rect x="108" y="26" width="2" height="2" rx=".3"/>
        </g>
        <rect y="48" width="120" height="8" fill="#333"/>
        <line x1="0" y1="52" x2="120" y2="52" stroke="#ffeb3b" strokeWidth="1" strokeDasharray="8 5" opacity=".4"/>
        <circle cx="30" cy="42" r="2" fill="#ffeb3b" opacity=".5"/><line x1="30" y1="44" x2="30" y2="48" stroke="#555" strokeWidth="1"/>
        <circle cx="85" cy="42" r="2" fill="#ffeb3b" opacity=".5"/><line x1="85" y1="44" x2="85" y2="48" stroke="#555" strokeWidth="1"/>
      </svg>
    )
    case 'mountain': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#87ceeb"/>
        <rect width="120" height="20" fill="#5ba3e0" opacity=".4"/>
        <ellipse cx="25" cy="10" rx="14" ry="4" fill="#fff" opacity=".5"/>
        <ellipse cx="95" cy="8" rx="10" ry="3" fill="#fff" opacity=".35"/>
        <path d="M-5,56 L20,14 L35,28 L55,6 L75,28 L90,10 L110,26 L125,56Z" fill="#3d6b4f"/>
        <path d="M-5,56 L15,24 L30,36 L50,16 L70,34 L85,18 L105,32 L125,56Z" fill="#4a8060"/>
        <path d="M47,16 L55,6 L63,16Z" fill="#fff" opacity=".75"/>
        <path d="M82,18 L90,10 L98,18Z" fill="#fff" opacity=".65"/>
        <path d="M8,56 L12,42 L16,56Z" fill="#2d5040"/><path d="M25,56 L28,46 L31,56Z" fill="#2d5040"/>
        <path d="M96,56 L99,44 L102,56Z" fill="#2d5040"/><path d="M110,56 L113,40 L116,56Z" fill="#2d5040"/>
        <path d="M0,52 Q30,48 60,50 Q90,52 120,48" fill="none" stroke="#666" strokeWidth="3.5"/>
        <path d="M0,52 Q30,48 60,50 Q90,52 120,48" fill="none" stroke="#fff" strokeWidth=".5" strokeDasharray="4 3" opacity=".4"/>
      </svg>
    )
    case 'valley': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#87ceeb"/>
        <rect width="120" height="28" fill="#ffa07a" opacity=".5"/>
        <rect width="120" height="14" fill="#ff8c42" opacity=".35"/>
        <circle cx="100" cy="12" r="8" fill="#ff6b35" opacity=".6"/>
        <circle cx="100" cy="12" r="5.5" fill="#ffd700" opacity=".8"/>
        <path d="M-5,38 Q20,28 45,34 Q70,26 95,32 Q110,28 125,38 L125,56 L-5,56Z" fill="#5a9c5a"/>
        <path d="M-5,44 Q25,34 55,40 Q80,34 105,38 L125,44 L125,56 L-5,56Z" fill="#4a8c4a"/>
        <path d="M-5,48 Q20,44 45,47 Q65,50 85,46 Q105,42 125,46" fill="none" stroke="#4a9ad9" strokeWidth="3" opacity=".5"/>
        <rect x="55" y="44" width="16" height="2" rx="1" fill="#8b7355"/>
        <rect x="57" y="44" width="1" height="5" fill="#8b7355"/><rect x="69" y="44" width="1" height="5" fill="#8b7355"/>
        <circle cx="15" cy="36" r="4" fill="#3d7a3d"/><rect x="14.5" y="40" width="1" height="3" fill="#6b4423"/>
        <circle cx="108" cy="34" r="3" fill="#3d7a3d"/><rect x="107.5" y="37" width="1" height="3" fill="#6b4423"/>
      </svg>
    )
    case 'village': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#87ceeb"/>
        <rect y="34" width="120" height="22" fill="#7caa5a"/>
        <path d="M0,50 Q30,46 60,50 Q90,54 120,48" fill="none" stroke="#a08060" strokeWidth="5" opacity=".6"/>
        <rect x="10" y="26" width="14" height="10" fill="#d4a574"/>
        <polygon points="10,26 17,19 24,26" fill="#c0392b"/>
        <rect x="14" y="30" width="3" height="6" fill="#6b4423"/>
        <rect x="20" y="28" width="2.5" height="2.5" fill="#87ceeb" opacity=".6"/>
        <rect x="55" y="24" width="16" height="12" fill="#deb887"/>
        <polygon points="55,24 63,16 71,24" fill="#8b4513"/>
        <rect x="60" y="30" width="3" height="6" fill="#6b4423"/>
        <rect x="65" y="26" width="2.5" height="2.5" fill="#87ceeb" opacity=".6"/>
        <rect x="92" y="28" width="12" height="8" fill="#c4a47a"/>
        <polygon points="92,28 98,22 104,28" fill="#a0522d"/>
        <rect x="96" y="31" width="2" height="5" fill="#6b4423"/>
        <circle cx="40" cy="30" r="5" fill="#3d7a3d"/><rect x="39.5" y="35" width="1" height="4" fill="#6b4423"/>
        <circle cx="82" cy="30" r="4" fill="#4a8a3d"/><rect x="81.5" y="34" width="1" height="3" fill="#6b4423"/>
        <g stroke="#8b7355" strokeWidth=".7" fill="none">
          <line x1="30" y1="38" x2="48" y2="38"/>
          {[32,36,40,44,48].map(x => <line key={x} x1={x} y1="36" x2={x} y2="40"/>)}
        </g>
        <path d="M75,12 Q77,10 79,12" fill="none" stroke="#444" strokeWidth=".5"/>
        <path d="M82,8 Q84,6 86,8" fill="none" stroke="#444" strokeWidth=".5"/>
      </svg>
    )
    case 'hills': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#87ceeb"/>
        <ellipse cx="30" cy="10" rx="14" ry="5" fill="#fff" opacity=".45"/>
        <ellipse cx="95" cy="7" rx="10" ry="3.5" fill="#fff" opacity=".35"/>
        <path d="M-5,56 Q15,28 40,36 Q55,22 75,32 Q95,20 125,30 L125,56Z" fill="#5a9c5a"/>
        <path d="M-5,56 Q10,36 35,42 Q55,30 75,38 Q95,28 125,36 L125,56Z" fill="#4a8c4a"/>
        <path d="M-5,56 Q20,42 45,48 Q65,38 90,44 Q110,36 125,42 L125,56Z" fill="#3d7a3d"/>
        <path d="M0,50 Q25,42 50,48 Q75,54 100,44 L120,42" fill="none" stroke="#666" strokeWidth="3"/>
        <path d="M0,50 Q25,42 50,48 Q75,54 100,44 L120,42" fill="none" stroke="#fff" strokeWidth=".5" strokeDasharray="3 3" opacity=".4"/>
        <circle cx="22" cy="36" r="3" fill="#2d6b2d"/><circle cx="58" cy="30" r="3.5" fill="#2d6b2d"/>
        <circle cx="98" cy="32" r="3" fill="#2d6b2d"/><circle cx="112" cy="38" r="2.5" fill="#367036"/>
      </svg>
    )
    case 'plains': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#b0d4f1"/>
        <rect width="120" height="14" fill="#87ceeb" opacity=".6"/>
        <circle cx="100" cy="14" r="7" fill="#ffd700" opacity=".7"/>
        <rect y="36" width="120" height="20" fill="#9cb86b"/>
        <g stroke="#b8c87b" strokeWidth=".7" opacity=".5">
          <line x1="0" y1="39" x2="120" y2="39"/><line x1="0" y1="42" x2="120" y2="42"/>
          <line x1="0" y1="45" x2="120" y2="45"/>
        </g>
        <rect y="48" width="120" height="6" fill="#8a8a6a"/>
        <line x1="0" y1="51" x2="120" y2="51" stroke="#dce775" strokeWidth=".6" strokeDasharray="6 4" opacity=".5"/>
        <g stroke="#c8a82b" strokeWidth=".6">
          <line x1="10" y1="36" x2="10" y2="32"/><line x1="10" y1="32" x2="12" y2="30"/>
          <line x1="35" y1="36" x2="35" y2="31"/><line x1="35" y1="31" x2="37" y2="29"/>
          <line x1="60" y1="36" x2="60" y2="33"/><line x1="60" y1="33" x2="58" y2="31"/>
          <line x1="80" y1="36" x2="80" y2="32"/><line x1="80" y1="32" x2="82" y2="30"/>
          <line x1="105" y1="36" x2="105" y2="32"/><line x1="105" y1="32" x2="107" y2="30"/>
        </g>
        <path d="M40,10 Q42,8 44,10" fill="none" stroke="#444" strokeWidth=".5"/>
        <path d="M48,6 Q50,4 52,6" fill="none" stroke="#444" strokeWidth=".5"/>
        <path d="M55,12 Q57,10 59,12" fill="none" stroke="#444" strokeWidth=".5"/>
      </svg>
    )
    case 'swamp': return (
      <svg viewBox="0 0 120 56" className="env-scene">
        <rect width="120" height="56" fill="#2a3a2a"/>
        <rect width="120" height="28" fill="#3a4a3a" opacity=".7"/>
        <ellipse cx="60" cy="24" rx="55" ry="7" fill="#4a5a4a" opacity=".35"/>
        <rect y="30" width="120" height="26" fill="#243a24" opacity=".6"/>
        <ellipse cx="25" cy="42" rx="8" ry="2" fill="#1a2e1a" opacity=".35"/>
        <ellipse cx="85" cy="38" rx="10" ry="2.5" fill="#1a2e1a" opacity=".35"/>
        <line x1="15" y1="18" x2="15" y2="38" stroke="#5a4a3a" strokeWidth="1.5"/>
        <line x1="15" y1="22" x2="20" y2="18" stroke="#5a4a3a" strokeWidth="1"/>
        <line x1="15" y1="26" x2="10" y2="22" stroke="#5a4a3a" strokeWidth=".8"/>
        <line x1="92" y1="16" x2="92" y2="36" stroke="#5a4a3a" strokeWidth="1.5"/>
        <line x1="92" y1="20" x2="97" y2="16" stroke="#5a4a3a" strokeWidth="1"/>
        <line x1="92" y1="24" x2="87" y2="20" stroke="#5a4a3a" strokeWidth=".8"/>
        <ellipse cx="38" cy="44" rx="3" ry="1.5" fill="#4a8a3d" opacity=".6"/>
        <ellipse cx="65" cy="40" rx="2.5" ry="1" fill="#4a8a3d" opacity=".5"/>
        <ellipse cx="105" cy="46" rx="3" ry="1.5" fill="#4a8a3d" opacity=".6"/>
        <line x1="48" y1="26" x2="48" y2="38" stroke="#5a6a3a" strokeWidth=".5"/>
        <ellipse cx="48" cy="26" rx="1" ry="2.5" fill="#6a5a3a"/>
        <line x1="72" y1="24" x2="72" y2="36" stroke="#5a6a3a" strokeWidth=".5"/>
        <ellipse cx="72" cy="24" rx="1" ry="2.5" fill="#6a5a3a"/>
        <path d="M0,50 Q30,46 60,50 Q90,54 120,48" fill="none" stroke="#5a4a3a" strokeWidth="3" opacity=".5"/>
      </svg>
    )
    default: return null
  }
}

/* ═══ COLLECTIBLES ═══ */
interface Collectible {
  id: number; x: number; y: number; section: string
  value: number; collected: boolean; emoji: string
}

function generateCollectibles(): Collectible[] {
  const items: Collectible[] = []
  let cid = 0
  const placements = [
    { sec: 'home',     pts: [{ x: 0.3, y: 0.5, v: 10, e: '⭐' }, { x: 0.7, y: 0.3, v: 15, e: '💎' }] },
    { sec: 'about',    pts: [{ x: 0.2, y: 0.4, v: 10, e: '⭐' }, { x: 0.8, y: 0.6, v: 20, e: '🏆' }, { x: 0.5, y: 0.8, v: 10, e: '⭐' }] },
    { sec: 'projects', pts: [{ x: 0.15, y: 0.3, v: 15, e: '💎' }, { x: 0.85, y: 0.5, v: 25, e: '👑' }, { x: 0.5, y: 0.7, v: 10, e: '⭐' }] },
    { sec: 'gitstats', pts: [{ x: 0.25, y: 0.4, v: 20, e: '🏆' }, { x: 0.75, y: 0.6, v: 15, e: '💎' }] },
    { sec: 'contact',  pts: [{ x: 0.4, y: 0.35, v: 30, e: '👑' }, { x: 0.6, y: 0.65, v: 10, e: '⭐' }] },
  ]
  for (const p of placements) {
    const el = document.getElementById(p.sec)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    const sY = window.scrollY
    for (const pt of p.pts) {
      items.push({
        id: ++cid,
        x: rect.left + rect.width * pt.x,
        y: sY + rect.top + rect.height * pt.y,
        section: p.sec, value: pt.v, collected: false, emoji: pt.e,
      })
    }
  }
  return items
}

/* ═══ TYPES ═══ */
interface Particle {
  id: number; x: number; y: number; age: number; maxAge: number
  vx: number; vy: number; size: number; type: 'smoke' | 'spark'
}
interface TrailDot { x: number; y: number; angle: number; age: number }
interface ParkingSlot { x: number; y: number; section: string; label: string }

let pid = 0

function getParkingSlots(): ParkingSlot[] {
  const slots: ParkingSlot[] = []
  for (const sec of SECTIONS) {
    const el = document.getElementById(sec.id)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    slots.push({ x: 50, y: window.scrollY + rect.top + 40, section: sec.id, label: sec.label })
  }
  return slots
}

/* ════════════════════════════════
   COMPONENT
   ════════════════════════════════ */
export default function CarMode() {
  const { mode, deactivate } = useFeatureMode()
  const active = mode === 'car'

  /* ── Driving state ── */
  const [carX, setCarX] = useState(0)
  const [carY, setCarY] = useState(0)
  const [carAngle, setCarAngle] = useState(0)
  const [speed, setSpeed] = useState(0)
  const [braking, setBraking] = useState(false)
  const [drifting, setDrifting] = useState(false)
  const [lightsOn, setLightsOn] = useState(true)
  const [showHint, setShowHint] = useState(true)
  const [particles, setParticles] = useState<Particle[]>([])
  const [trail, setTrail] = useState<TrailDot[]>([])

  /* ── Parking ── */
  const [parkingSlots, setParkingSlots] = useState<ParkingSlot[]>([])
  const [parkedAt, setParkedAt] = useState<string | null>(null)
  const [parkedPersist, setParkedPersist] = useState(false)
  const [parkReminder, setParkReminder] = useState<string | null>(null)
  const [parkProgress, setParkProgress] = useState<{ section: string; pct: number } | null>(null)

  /* ── Garage / selection ── */
  const [carColorIdx, setCarColorIdx] = useState(0)
  const [carTypeIdx, setCarTypeIdx] = useState(0)
  const [showGarage, setShowGarage] = useState(false)

  /* ── Game ── */
  const [envIdx, setEnvIdx] = useState(0)
  const [gameMode, setGameMode] = useState<GameMode>('explore')
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [collectibles, setCollectibles] = useState<Collectible[]>([])
  const [timerMs, setTimerMs] = useState(0)
  const [visitedParking, setVisitedParking] = useState<Set<string>>(new Set())
  const [gameComplete, setGameComplete] = useState(false)
  const [scorePopup, setScorePopup] = useState<{ x: number; y: number; v: number; id: number } | null>(null)

  /* ── Refs ── */
  const keysRef = useRef(new Set<string>())
  const stRef = useRef({ x: 0, y: 0, a: -90, spd: 0 })
  const animRef = useRef(0)
  const trailBuf = useRef<TrailDot[]>([])
  const partBuf = useRef<Particle[]>([])
  const frame = useRef(0)
  const scrollLockRef = useRef(false)
  const parkedSectionRef = useRef<string | null>(null)
  // Timer ref: deterministic, stops instantly
  const timerStartRef = useRef(0)
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const gameCompleteRef = useRef(false)
  // Proximity-park dwell tracking: { [sectionId]: timestamp entered zone }
  const parkDwellRef = useRef<Record<string, number>>({})


  const carColor = CAR_COLORS[carColorIdx]
  const carType = CAR_TYPES[carTypeIdx]
  const env = ENVIRONMENTS[envIdx]

  /* ═══════════════════════════
     EFFECTS
     ═══════════════════════════ */

  // ── Scroll lock while driving ──
  useEffect(() => {
    if (!active) return
    const blockScroll = (e: Event) => { if (scrollLockRef.current) e.preventDefault() }
    window.addEventListener('wheel', blockScroll, { passive: false })
    window.addEventListener('touchmove', blockScroll, { passive: false })
    return () => {
      window.removeEventListener('wheel', blockScroll)
      window.removeEventListener('touchmove', blockScroll)
    }
  }, [active])

  useEffect(() => {
    scrollLockRef.current = active && !parkedPersist
  }, [active, parkedPersist])

  // ── Init position ──
  useEffect(() => {
    if (!active) return
    const init = () => {
      const sx = window.innerWidth / 2
      const sy = window.scrollY + window.innerHeight / 2
      stRef.current = { x: sx, y: sy, a: -90, spd: 0 }
      setCarX(sx); setCarY(sy); setCarAngle(-90); setSpeed(0)
      setParticles([]); setTrail([])
      trailBuf.current = []; partBuf.current = []
      setShowHint(true); setParkedAt(null); setParkedPersist(false)
      setParkReminder(null); setParkProgress(null); setScore(0)
      setGameStarted(false); setGameComplete(false)
      gameCompleteRef.current = false
      setVisitedParking(new Set()); setTimerMs(0)
      parkDwellRef.current = {}
      setParkingSlots(getParkingSlots())
      setCollectibles(generateCollectibles())
    }
    requestAnimationFrame(() => setTimeout(init, 50))
    return () => {
      scrollLockRef.current = false
      // Clean ALL env classes on deactivate
      document.body.removeAttribute('data-car-env')
      if (timerIntervalRef.current) { clearInterval(timerIntervalRef.current); timerIntervalRef.current = null }
    }
  }, [active])

  // ── Apply environment as data attribute on body (global theming) ──
  useEffect(() => {
    if (active && gameStarted) {
      document.body.setAttribute('data-car-env', env.key)
    } else if (!active) {
      document.body.removeAttribute('data-car-env')
    }
  }, [active, gameStarted, env.key])

  // ── Park-reminder: scrolled away from parked section ──
  useEffect(() => {
    if (!active || !parkedPersist || !parkedSectionRef.current) {
      setParkReminder(null); return
    }
    const check = () => {
      const secEl = document.getElementById(parkedSectionRef.current!)
      if (!secEl) return
      const rect = secEl.getBoundingClientRect()
      const inView = rect.top < window.innerHeight && rect.bottom > 0
      if (!inView) {
        const slot = SECTIONS.find(s => s.id === parkedSectionRef.current)
        setParkReminder(slot?.label || parkedSectionRef.current)
      } else { setParkReminder(null) }
    }
    window.addEventListener('scroll', check, { passive: true })
    check()
    return () => window.removeEventListener('scroll', check)
  }, [active, parkedPersist])

  // ── Keys ──
  useEffect(() => {
    if (!active) return
    const dn = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      keysRef.current.add(k)
      if (k === 'escape') { deactivate(); return }
      if (k === 'l') setLightsOn(v => !v)
      if (k === 'g') setShowGarage(v => !v)
      if (k === 'r' && parkedPersist) handleUnpark()
    }
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', dn)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); keysRef.current.clear() }
  }, [active, deactivate, parkedPersist, gameStarted])

  // ── Update parking slots on scroll ──
  useEffect(() => {
    if (!active) return
    const update = () => setParkingSlots(getParkingSlots())
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [active])

  /* ═══════════════════════════
     TIMER — strict start/stop
     ═══════════════════════════ */
  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current)
      timerIntervalRef.current = null
    }
    // Freeze final time
    if (timerStartRef.current > 0) {
      setTimerMs(Date.now() - timerStartRef.current)
    }
  }, [])

  const startTimer = useCallback(() => {
    stopTimer()
    timerStartRef.current = Date.now()
    setTimerMs(0)
    timerIntervalRef.current = setInterval(() => {
      if (gameCompleteRef.current) return // guard
      setTimerMs(Date.now() - timerStartRef.current)
    }, 100)
  }, [stopTimer])

  /* ═══════════════════════════
     COMPLETION — deterministic
     ═══════════════════════════ */
  const triggerComplete = useCallback(() => {
    if (gameCompleteRef.current) return // prevent double
    gameCompleteRef.current = true
    setGameComplete(true)
    stopTimer()
  }, [stopTimer])

  /* ═══════════════════════════
     PARK (proximity-based, 3s dwell)
     ═══════════════════════════ */
  const handleUnpark = useCallback(() => {
    setParkedPersist(false)
    setParkedAt(null)
    parkedSectionRef.current = null
    setParkReminder(null)
  }, [])

  const commitPark = useCallback((slot: ParkingSlot) => {
    stRef.current = { x: slot.x, y: slot.y, a: 0, spd: 0 }
    setParkedAt(slot.section)
    setParkedPersist(true)
    parkedSectionRef.current = slot.section
    // Only register in parking mode
    if (gameMode === 'parking' && gameStarted && !gameCompleteRef.current) {
      setVisitedParking(prev => {
        const n = new Set(prev)
        n.add(slot.section)
        if (n.size >= SECTIONS.length) {
          // Use setTimeout(0) to let state propagate then complete
          setTimeout(() => triggerComplete(), 0)
        }
        return n
      })
    }
  }, [gameMode, gameStarted, triggerComplete])

  /* ═══════════════════════════
     START GAME
     ═══════════════════════════ */
  const startGame = useCallback(() => {
    setGameStarted(true)
    setShowGarage(false)
    setScore(0)
    setGameComplete(false)
    gameCompleteRef.current = false
    setVisitedParking(new Set())
    parkDwellRef.current = {}
    setParkProgress(null)
    setCollectibles(generateCollectibles())
    handleUnpark()
    // Start timer for parking & collect modes
    if (gameMode !== 'explore') {
      startTimer()
    }
  }, [gameMode, handleUnpark, startTimer])

  const exitToGarage = useCallback(() => {
    stopTimer()
    setGameStarted(false)
    setGameComplete(false)
    gameCompleteRef.current = false
    setShowGarage(true)
  }, [stopTimer])

  /* ═══════════════════════════
     PHYSICS LOOP
     ═══════════════════════════ */
  useEffect(() => {
    if (!active) return
    const loop = () => {
      frame.current++

      // Skip physics when parked
      if (parkedPersist) {
        animRef.current = requestAnimationFrame(loop)
        return
      }

      const keys = keysRef.current
      const s = stRef.current
      const ct = carType

      const fwd = keys.has('w') || keys.has('arrowup')
      const bck = keys.has('s') || keys.has('arrowdown')
      const lft = keys.has('a') || keys.has('arrowleft')
      const rgt = keys.has('d') || keys.has('arrowright')
      const brk = keys.has(' ')

      if (fwd) s.spd = Math.min(s.spd + ct.accel, ct.maxSpd)
      else if (bck) s.spd = Math.max(s.spd - ct.accel * 0.7, -ct.maxSpd * 0.4)
      else s.spd *= FRICTION

      if (brk) s.spd *= BRAKE_FRICTION
      if (Math.abs(s.spd) < 0.05) s.spd = 0

      const effTurn = TURN_SPEED
      const tf = Math.min(Math.abs(s.spd) / 3, 1)
      if (lft) s.a -= effTurn * tf * (s.spd >= 0 ? 1 : -1)
      if (rgt) s.a += effTurn * tf * (s.spd >= 0 ? 1 : -1)

      const isDrift = (lft || rgt) && Math.abs(s.spd) > ct.maxSpd * 0.6
      setDrifting(isDrift)
      setBraking(brk && Math.abs(s.spd) > 1)

      const rad = (s.a * Math.PI) / 180
      s.x += Math.cos(rad) * s.spd
      s.y += Math.sin(rad) * s.spd

      const dH = document.documentElement.scrollHeight
      s.x = Math.max(30, Math.min(window.innerWidth - 30, s.x))
      s.y = Math.max(30, Math.min(dH - 30, s.y))

      // ── Exhaust smoke ──
      const np = [...partBuf.current]
      if (Math.abs(s.spd) > 0.5 && frame.current % 3 === 0) {
        const rx = s.x - Math.cos(rad) * 24
        const ry = s.y - Math.sin(rad) * 24
        np.push({
          id: ++pid, x: rx + (Math.random() - 0.5) * 6, y: ry + (Math.random() - 0.5) * 6,
          age: 0, maxAge: 30 + Math.random() * 20,
          vx: -Math.cos(rad) * 0.5 + (Math.random() - 0.5) * 0.8,
          vy: -Math.sin(rad) * 0.5 + (Math.random() - 0.5) * 0.8 - 0.3,
          size: 4 + Math.random() * 6, type: 'smoke',
        })
      }

      // ── Drift sparks ──
      if (isDrift && frame.current % 2 === 0) {
        const side = (lft ? 1 : -1) * 12
        const px = -Math.sin(rad); const py = Math.cos(rad)
        np.push({
          id: ++pid, x: s.x - Math.cos(rad) * 18 + px * side,
          y: s.y - Math.sin(rad) * 18 + py * side,
          age: 0, maxAge: 10 + Math.random() * 8,
          vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 - 0.5,
          size: 2 + Math.random() * 3, type: 'spark',
        })
      }

      for (let i = np.length - 1; i >= 0; i--) {
        const p = np[i]; p.age++; p.x += p.vx; p.y += p.vy
        if (p.type === 'smoke') { p.size += 0.15; p.vx *= 0.97; p.vy *= 0.97 }
        if (p.age >= p.maxAge) np.splice(i, 1)
      }
      partBuf.current = np

      const nt = [...trailBuf.current]
      if (Math.abs(s.spd) > 1.5 && frame.current % 2 === 0) {
        nt.push({ x: s.x, y: s.y, angle: s.a, age: 0 })
      }
      for (let i = nt.length - 1; i >= 0; i--) { nt[i].age++; if (nt[i].age > 120) nt.splice(i, 1) }
      trailBuf.current = nt

      setCarX(s.x); setCarY(s.y); setCarAngle(s.a); setSpeed(s.spd)
      if (frame.current % 3 === 0) { setParticles([...partBuf.current]); setTrail([...trailBuf.current]) }

      // ═══ COLLECTOR mode: gem pickup (ONLY in collect mode) ═══
      if (gameStarted && gameMode === 'collect' && !gameCompleteRef.current) {
        setCollectibles(prev => {
          let changed = false
          const next = prev.map(c => {
            if (c.collected) return c
            const dx = s.x - c.x; const dy = s.y - c.y
            if (Math.sqrt(dx * dx + dy * dy) < COLLECT_RADIUS) {
              changed = true
              setScore(sc => sc + c.value)
              setScorePopup({ x: s.x, y: s.y, v: c.value, id: c.id })
              setTimeout(() => setScorePopup(null), 800)
              return { ...c, collected: true }
            }
            return c
          })
          if (changed) {
            const remaining = next.filter(c => !c.collected)
            if (remaining.length === 0) {
              setTimeout(() => triggerComplete(), 0)
            }
          }
          return changed ? next : prev
        })
      }

      // ═══ PARKING mode: proximity-based 3s dwell (ONLY in parking mode or explore) ═══
      if (gameStarted && (gameMode === 'parking' || gameMode === 'explore') && !gameCompleteRef.current) {
        const currentSlots = getParkingSlots()
        const dwells = parkDwellRef.current
        let closestSlot: ParkingSlot | null = null
        let closestDist = PARK_ZONE_RADIUS

        for (const slot of currentSlots) {
          const d = Math.sqrt((s.x - slot.x) ** 2 + (s.y - slot.y) ** 2)
          if (d < closestDist) { closestDist = d; closestSlot = slot }
        }

        // Reset dwell for any slot we are NOT in
        for (const key of Object.keys(dwells)) {
          if (!closestSlot || key !== closestSlot.section) {
            delete dwells[key]
          }
        }

        if (closestSlot) {
          const sec = closestSlot.section
          // Skip already-visited spots
          if (visitedParking.has(sec)) {
            setParkProgress(null)
          } else {
            const now = Date.now()
            if (!dwells[sec]) dwells[sec] = now
            const elapsed = now - dwells[sec]
            const pct = Math.min(elapsed / PARK_DWELL_MS, 1)
            setParkProgress({ section: sec, pct })

            if (pct >= 1) {
              // Commit the park
              delete dwells[sec]
              setParkProgress(null)
              commitPark(closestSlot)
            }
          }
        } else {
          setParkProgress(null)
        }
      }

      // ── Auto-scroll ──
      const viewTop = window.scrollY
      const viewBot = viewTop + window.innerHeight
      const margin = 160
      if (s.y < viewTop + margin) window.scrollTo({ top: Math.max(0, s.y - margin), behavior: 'auto' })
      else if (s.y > viewBot - margin) window.scrollTo({ top: s.y - window.innerHeight + margin, behavior: 'auto' })

      animRef.current = requestAnimationFrame(loop)
    }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [active, parkedPersist, carType, gameStarted, gameMode, visitedParking, triggerComplete, commitPark])

  /* ═══════════════════════════
     RENDER GUARDS
     ═══════════════════════════ */
  if (!active) return null

  const absSpd = Math.abs(speed)
  const moving = absSpd > 0.3
  const spdPct = absSpd / carType.maxSpd
  const screenY = carY - window.scrollY
  const timerSec = Math.floor(timerMs / 1000)
  const timerMin = Math.floor(timerSec / 60)
  const timerSecR = timerSec % 60
  const timerTenths = Math.floor((timerMs % 1000) / 100)

  const showCollectibles = gameMode === 'collect'                  // Mode isolation
  const showParking = gameMode === 'parking' || gameMode === 'explore'  // Mode isolation

  const totalCollectibles = collectibles.length
  const collectedCount = collectibles.filter(c => c.collected).length
  const parkedCount = visitedParking.size

  /* ═══ Full-screen Garage ═══ */
  if (showGarage && !gameStarted) {
    return (
      <div className="car-mode-overlay" style={{ pointerEvents: 'auto' }}>
        <div className="garage-fullscreen">
          {/* Env-themed backdrop */}
          <div className="garage-backdrop" style={{ background: `${env.bgGrad}, ${env.groundTex}` }} />

          <div className="garage-header">
            <button className="garage-back" onClick={() => setShowGarage(false)}>
              ← <span className="garage-back-key">ESC</span>
            </button>
            <h2 className="garage-fs-title">🔧 Garage</h2>
            <div style={{ width: 80 }} />
          </div>

          {/* Car type selection */}
          <div className="garage-fs-section">
            <h3>Select Your Ride</h3>
            <div className="garage-car-grid">
              {CAR_TYPES.map((ct, i) => (
                <button key={ct.name}
                  className={`garage-car-card ${i === carTypeIdx ? 'selected' : ''}`}
                  onClick={() => setCarTypeIdx(i)}>
                  <div className="car-card-preview"
                    style={{
                      '--car-base': CAR_COLORS[carColorIdx].base,
                      '--car-dark': CAR_COLORS[carColorIdx].dark,
                      '--car-darker': CAR_COLORS[carColorIdx].darker,
                    } as React.CSSProperties}>
                    <div className="preview-car-body" style={{
                      width: ct.bodyW, height: ct.bodyH, borderRadius: ct.bodyR
                    }}>
                      <div className="preview-car-roof" style={{ width: ct.roofW, height: ct.roofH }} />
                      <div className="preview-windshield" />
                    </div>
                    <div className="preview-wheel pw-fl" style={{ width: ct.wheelSize, height: ct.wheelSize }} />
                    <div className="preview-wheel pw-fr" style={{ width: ct.wheelSize, height: ct.wheelSize }} />
                    <div className="preview-wheel pw-bl" style={{ width: ct.wheelSize, height: ct.wheelSize }} />
                    <div className="preview-wheel pw-br" style={{ width: ct.wheelSize, height: ct.wheelSize }} />
                  </div>
                  <span className="car-card-icon">{ct.icon}</span>
                  <span className="car-card-name">{ct.name}</span>
                  <span className="car-card-desc">{ct.desc}</span>
                  <div className="car-card-stats">
                    <div className="stat-row">
                      <span>Speed</span>
                      <div className="stat-bar"><div className="stat-fill" style={{ width: `${(ct.maxSpd / 9) * 100}%` }} /></div>
                    </div>
                    <div className="stat-row">
                      <span>Accel</span>
                      <div className="stat-bar"><div className="stat-fill accel" style={{ width: `${(ct.accel / 0.22) * 100}%` }} /></div>
                    </div>
                    <div className="stat-row">
                      <span>Handle</span>
                      <span className="stat-text">{ct.handling}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div className="garage-fs-section">
            <h3>Paint Job</h3>
            <div className="garage-color-row">
              {CAR_COLORS.map((c, i) => (
                <button key={c.name}
                  className={`garage-fs-color ${i === carColorIdx ? 'active' : ''}`}
                  style={{ background: c.base }}
                  onClick={() => setCarColorIdx(i)}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Environment — with descriptions + live preview indicator */}
          <div className="garage-fs-section">
            <h3>Environment</h3>
            <div className="garage-env-row">
              {ENVIRONMENTS.map((e, i) => (
                <button key={e.name}
                  className={`garage-env-btn ${i === envIdx ? 'active' : ''}`}
                  onClick={() => setEnvIdx(i)}>
                  <EnvSceneSVG envKey={e.key} />
                  <span className="env-name">{e.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Game mode — with objectives */}
          <div className="garage-fs-section">
            <h3>Game Mode</h3>
            <div className="garage-mode-row">
              {GAME_MODES.map(m => (
                <button key={m.id}
                  className={`garage-mode-btn ${gameMode === m.id ? 'active' : ''}`}
                  onClick={() => setGameMode(m.id)}>
                  <span className="mode-icon">{m.icon}</span>
                  <span className="mode-name">{m.name}</span>
                  <span className="mode-desc">{m.desc}</span>
                  <span className="mode-objective">{m.objective}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Start button */}
          <button className="garage-start-btn" onClick={startGame}>
            🚀 Start Driving
          </button>
        </div>
      </div>
    )
  }

  /* ═══ MAIN DRIVING VIEW ═══ */
  return (
    <div className="car-mode-overlay">
      {/* Environment CSS overlay (ambient tinting) */}
      <div className="car-env-layer" style={{ background: env.bgGrad }} />
      <div className="car-road-overlay" style={{ backgroundImage: env.groundTex }} />

      {/* Env-specific ambient decorations */}
      {env.key === 'swamp' && <div className="env-ambient env-fog" />}
      {env.key === 'city' && <div className="env-ambient env-city-glow" />}
      {env.key === 'mountain' && <div className="env-ambient env-mountain-mist" />}
      {env.key === 'valley' && <div className="env-ambient env-valley-sun" />}

      {/* Tire marks SVG */}
      <svg className="car-trail-svg" style={{ top: -window.scrollY }}>
        {trail.map((t, i) => {
          const op = Math.max(0, 1 - t.age / 120) * 0.18
          const r = (t.angle * Math.PI) / 180
          const px = -Math.sin(r) * 8; const py = Math.cos(r) * 8
          return (
            <g key={i}>
              <circle cx={t.x + px} cy={t.y + py} r={1.8} fill={`rgba(80,80,80,${op})`} />
              <circle cx={t.x - px} cy={t.y - py} r={1.8} fill={`rgba(80,80,80,${op})`} />
            </g>
          )
        })}
      </svg>

      {/* ═══ PARKING SLOTS — Only in parking/explore mode ═══ */}
      {showParking && parkingSlots.map(slot => {
        const slotScreenY = slot.y - window.scrollY
        if (slotScreenY < -40 || slotScreenY > window.innerHeight + 40) return null
        const visited = visitedParking.has(slot.section)
        const isParkingInProgress = parkProgress?.section === slot.section
        const pct = isParkingInProgress ? parkProgress!.pct : 0

        return (
          <div key={slot.section}
            className={`parking-slot ${isParkingInProgress ? 'nearby' : ''} ${visited ? 'visited' : ''}`}
            style={{ left: slot.x, top: slotScreenY }}>
            {/* Progress ring */}
            {isParkingInProgress && !visited && (
              <svg className="park-progress-ring" width="44" height="44" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(33,150,243,0.2)" strokeWidth="3" />
                <circle cx="22" cy="22" r="18" fill="none" stroke="#2196f3" strokeWidth="3"
                  strokeDasharray={`${2 * Math.PI * 18}`}
                  strokeDashoffset={`${2 * Math.PI * 18 * (1 - pct)}`}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.1s linear', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
              </svg>
            )}
            <div className="parking-slot-marker">{visited ? '✓' : 'P'}</div>
            <span className="parking-slot-label">{slot.label}</span>
            {isParkingInProgress && !visited && (
              <span className="parking-slot-hint">Hold position… {Math.round(pct * 100)}%</span>
            )}
          </div>
        )
      })}

      {/* ═══ COLLECTIBLE GEMS — Only in collect mode ═══ */}
      {showCollectibles && gameStarted && collectibles.map(c => {
        if (c.collected) return null
        const cy = c.y - window.scrollY
        if (cy < -40 || cy > window.innerHeight + 40) return null
        return (
          <div key={c.id} className="car-collectible" style={{ left: c.x, top: cy }}>
            <span className="collectible-emoji">{c.emoji}</span>
            <span className="collectible-value">+{c.value}</span>
          </div>
        )
      })}

      {/* Score popup */}
      {scorePopup && (
        <div className="score-popup" style={{ left: scorePopup.x, top: screenY - 20 }}>
          +{scorePopup.v}
        </div>
      )}

      {/* Parked persistent notice */}
      {parkedPersist && (
        <div className="car-parked-notice">
          <span>🅿️ Parked at <strong>{parkingSlots.find(s => s.section === parkedSectionRef.current)?.label}</strong></span>
          <span className="parked-hint">Press <kbd>R</kbd> to resume driving</span>
        </div>
      )}

      {/* Park reminder when scrolled away */}
      {parkReminder && (
        <div className="car-park-reminder">
          🚗 Your car is parked at {parkReminder}
        </div>
      )}

      {/* Smoke & spark particles */}
      {particles.map((p) => {
        const life = 1 - p.age / p.maxAge
        const pScreenY = p.y - window.scrollY
        return p.type === 'smoke' ? (
          <div key={p.id} className="car-smoke" style={{
            left: p.x, top: pScreenY, width: p.size, height: p.size,
            opacity: life * 0.45, transform: 'translate(-50%,-50%)',
          }} />
        ) : (
          <div key={p.id} className="car-spark" style={{
            left: p.x, top: pScreenY, opacity: life,
            transform: `translate(-50%,-50%) scale(${life})`,
          }} />
        )
      })}

      {/* THE CAR */}
      <div
        className={`car-vehicle ${moving ? 'moving' : ''} ${drifting ? 'drifting' : ''} ${braking ? 'braking' : ''}`}
        style={{
          left: carX, top: screenY, width: carType.bodyW, height: carType.bodyH + 4,
          transform: `translate(-50%,-50%) rotate(${carAngle}deg)`,
          '--car-base': carColor.base, '--car-dark': carColor.dark, '--car-darker': carColor.darker,
        } as React.CSSProperties}>
        {lightsOn && <div className="car-beam" style={{ opacity: moving ? 0.5 + spdPct * 0.5 : 0.25 }} />}
        <div className="car-body" style={{ width: carType.bodyW, height: carType.bodyH, borderRadius: carType.bodyR }}>
          <div className="car-roof" style={{ width: carType.roofW, height: carType.roofH }} />
          <div className="car-windshield" />
          <div className="car-rear-window" />
          <div className={`car-hl left ${lightsOn ? 'on' : ''}`} />
          <div className={`car-hl right ${lightsOn ? 'on' : ''}`} />
          <div className={`car-tl left ${braking ? 'brake' : ''}`} />
          <div className={`car-tl right ${braking ? 'brake' : ''}`} />
          <div className="car-mirror left" />
          <div className="car-mirror right" />
          <div className="car-exhaust-pipe" />
          {carType.features.includes('spoiler') && <div className="car-spoiler" />}
          {carType.features.includes('splitter') && <div className="car-splitter" />}
          {carType.features.includes('vent') && <><div className="car-vent top" /><div className="car-vent bottom" /></>}
          {carType.features.includes('rack') && <div className="car-rack" />}
          {carType.features.includes('bullbar') && <div className="car-bullbar" />}
          {carType.features.includes('bed') && <div className="car-bed" />}
          {carType.features.includes('step') && <><div className="car-step top" /><div className="car-step bottom" /></>}
          {carType.features.includes('door-line') && <div className="car-door-line" />}
        </div>
        <div className={`car-wheel fl ${moving ? 'spin' : ''}`} style={{ width: carType.wheelSize, height: carType.wheelSize }}><div className="wheel-rim" /></div>
        <div className={`car-wheel fr ${moving ? 'spin' : ''}`} style={{ width: carType.wheelSize, height: carType.wheelSize }}><div className="wheel-rim" /></div>
        <div className={`car-wheel bl ${moving ? 'spin' : ''}`} style={{ width: carType.wheelSize, height: carType.wheelSize }}><div className="wheel-rim" /></div>
        <div className={`car-wheel br ${moving ? 'spin' : ''}`} style={{ width: carType.wheelSize, height: carType.wheelSize }}><div className="wheel-rim" /></div>
      </div>

      {/* Speedometer */}
      {moving && (
        <div className="car-hud" style={{ left: carX, top: screenY + carType.bodyH / 2 + 14 }}>
          <div className="car-hud-bar"><div className="car-hud-fill" style={{ width: `${Math.min(spdPct, 1) * 100}%` }} /></div>
          <span className="car-hud-text">{Math.round(absSpd * 20)} km/h</span>
        </div>
      )}

      {/* ═══ Game HUD — top-left ═══ */}
      {gameStarted && (
        <div className="car-game-hud">
          <div className="game-hud-header">
            <span className="game-hud-env">{env.icon} {env.name}</span>
            <span className="game-hud-mode">{GAME_MODES.find(m => m.id === gameMode)?.icon} {GAME_MODES.find(m => m.id === gameMode)?.name}</span>
          </div>

          {/* Timer (parking & collect modes only) */}
          {gameMode !== 'explore' && (
            <div className={`game-hud-timer ${gameComplete ? 'stopped' : ''}`}>
              ⏱️ {timerMin}:{timerSecR.toString().padStart(2, '0')}.{timerTenths}
            </div>
          )}

          {/* Progress */}
          {gameMode === 'collect' && (
            <div className="game-hud-progress">
              <span className="game-hud-score">⭐ {score} pts</span>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${totalCollectibles > 0 ? (collectedCount / totalCollectibles) * 100 : 0}%` }} />
              </div>
              <span className="progress-text">{collectedCount}/{totalCollectibles} gems</span>
            </div>
          )}

          {gameMode === 'parking' && (
            <div className="game-hud-progress">
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill parking" style={{ width: `${(parkedCount / SECTIONS.length) * 100}%` }} />
              </div>
              <span className="progress-text">{parkedCount}/{SECTIONS.length} spots parked</span>
            </div>
          )}
        </div>
      )}

      {/* ═══ Game Complete Overlay ═══ */}
      {gameComplete && (
        <div className="car-game-complete">
          <div className="complete-icon">{gameMode === 'parking' ? '🚗' : '🎉'}</div>
          <h2>{gameMode === 'parking'
            ? 'All spots visited 🚗'
            : 'All collectibles acquired 🎉'
          }</h2>
          <div className="complete-stats">
            <div className="complete-stat">
              <span className="stat-label">Time</span>
              <span className="stat-value">{timerMin}:{timerSecR.toString().padStart(2, '0')}.{timerTenths}</span>
            </div>
            {gameMode === 'collect' && (
              <div className="complete-stat">
                <span className="stat-label">Score</span>
                <span className="stat-value">{score} pts</span>
              </div>
            )}
          </div>
          <button className="game-complete-btn" onClick={exitToGarage}>
            🔧 Back to Garage
          </button>
        </div>
      )}

      {/* Mini garage (in-game) */}
      {showGarage && gameStarted && (
        <div className="car-garage-mini">
          <div className="garage-title">🔧 Quick Paint</div>
          <div className="garage-options">
            {CAR_COLORS.map((c, i) => (
              <button key={c.name}
                className={`garage-color-btn ${i === carColorIdx ? 'active' : ''}`}
                style={{ background: c.base }}
                onClick={() => setCarColorIdx(i)}
                title={c.name} />
            ))}
          </div>
        </div>
      )}

      {/* Instructions panel */}
      {showHint && (
        <div className="car-hint-bar">
          <span>
            🏎️ <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Drive
            &nbsp;·&nbsp; <kbd>Space</kbd> Brake
            &nbsp;·&nbsp; <kbd>L</kbd> Lights
            &nbsp;·&nbsp; <kbd>G</kbd> Garage
            {showParking && <>&nbsp;·&nbsp; Hold near <strong>P</strong> to park</>}
            {parkedPersist && <>&nbsp;·&nbsp; <kbd>R</kbd> Resume</>}
            &nbsp;·&nbsp; <kbd>Esc</kbd> Exit
          </span>
          <button className="hint-close-btn" onClick={() => setShowHint(false)}>✕</button>
        </div>
      )}
    </div>
  )
}
