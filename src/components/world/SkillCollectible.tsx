import { memo } from 'react'
import type { SkillCollectible } from '../../engine/worldObjects'

interface Props {
  skill: SkillCollectible
}

/** Floating orb collectible with skill initial */
function SkillCollectibleEl({ skill }: Props) {
  const initial = skill.skillName.charAt(0).toUpperCase()

  return (
    <div className={`wo-skill ${skill.collected ? 'wo-skill--collected' : ''}`}>
      <div
        className="wo-skill__orb"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${skill.color}, ${skill.color}aa)`,
          ['--wo-skill-color' as string]: skill.color,
        }}
      >
        {initial}
      </div>
    </div>
  )
}

export default memo(SkillCollectibleEl)
