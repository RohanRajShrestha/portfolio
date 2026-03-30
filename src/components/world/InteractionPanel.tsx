import { memo, useEffect } from 'react'
import type {
  AnyWorldObject,
  ProjectBuilding,
  SkillCollectible,
  MilestoneMarker,
  ContactHub,
} from '../../engine/worldObjects'

interface Props {
  object: AnyWorldObject
  onClose: () => void
}

/** Viewport-fixed panel showing portfolio item details */
function InteractionPanel({ object, onClose }: Props) {
  /* Close on Escape */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'e' || e.key === 'E') {
        onClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const kindLabel =
    object.kind === 'project'   ? 'Project' :
    object.kind === 'skill'     ? 'Skill' :
    object.kind === 'milestone' ? 'Milestone' :
    object.kind === 'contact'   ? 'Contact' : ''

  return (
    <div className="wo-panel-backdrop" onClick={onClose}>
      <div className="wo-panel" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="wo-panel__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="wo-panel__kind">{kindLabel}</span>
            <h2 className="wo-panel__title">{object.label}</h2>
          </div>
          <button className="wo-panel__close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="wo-panel__body">
          {object.kind === 'project' && <ProjectPanel obj={object} />}
          {object.kind === 'skill' && <SkillPanel obj={object} />}
          {object.kind === 'milestone' && <MilestonePanel obj={object} />}
          {object.kind === 'contact' && <ContactPanel obj={object} />}
        </div>
      </div>
    </div>
  )
}

/* ── Project ── */

function ProjectPanel({ obj }: { obj: ProjectBuilding }) {
  return (
    <div>
      <img
        className="wo-panel-project__image"
        src={obj.image}
        alt={obj.title}
        loading="lazy"
      />
      <p className="wo-panel-project__desc">{obj.description}</p>
      <div className="wo-panel-project__tags">
        {obj.tags.map(tag => (
          <span key={tag} className="wo-panel-project__tag">{tag}</span>
        ))}
      </div>
      <div className="wo-panel-project__links">
        <a
          href={obj.github}
          target="_blank"
          rel="noopener noreferrer"
          className="wo-panel-project__link wo-panel-project__link--github"
        >
          GitHub
        </a>
        <a
          href={obj.live}
          target="_blank"
          rel="noopener noreferrer"
          className="wo-panel-project__link wo-panel-project__link--live"
        >
          Live Demo
        </a>
      </div>
    </div>
  )
}

/* ── Skill ── */

function SkillPanel({ obj }: { obj: SkillCollectible }) {
  return (
    <div>
      <div
        className="wo-panel-skill__icon"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${obj.color}, ${obj.color}88)`,
          ['--wo-skill-panel-color' as string]: obj.color,
        }}
      >
        {obj.skillName.charAt(0)}
      </div>
      <div className="wo-panel-skill__name">{obj.skillName}</div>
      <div className="wo-panel-skill__collected">
        {obj.collected ? '✓ Collected!' : 'Skill discovered'}
      </div>
    </div>
  )
}

/* ── Milestone ── */

function MilestonePanel({ obj }: { obj: MilestoneMarker }) {
  return (
    <div>
      <div className="wo-panel-milestone__value">{obj.value}</div>
      <div className="wo-panel-milestone__stat">{obj.stat}</div>
    </div>
  )
}

/* ── Contact ── */

function ContactPanel({ obj }: { obj: ContactHub }) {
  return (
    <div>
      <p className="wo-panel-contact__text">{obj.text}</p>
      <div className="wo-panel-contact__info">
        <div className="wo-panel-contact__row">
          <span className="wo-panel-contact__row-label">Email</span>
          <a href={`mailto:${obj.email}`}>{obj.email}</a>
        </div>
        <div className="wo-panel-contact__row">
          <span className="wo-panel-contact__row-label">Location</span>
          <span>{obj.location}</span>
        </div>
        <div className="wo-panel-contact__row">
          <span className="wo-panel-contact__row-label">Phone</span>
          <span>{obj.phone}</span>
        </div>
        <div className="wo-panel-contact__row">
          <span className="wo-panel-contact__row-label">GitHub</span>
          <a href={`https://github.com/${obj.github}`} target="_blank" rel="noopener noreferrer">
            {obj.github}
          </a>
        </div>
        <div className="wo-panel-contact__row">
          <span className="wo-panel-contact__row-label">LinkedIn</span>
          <a href={`https://linkedin.com/in/${obj.linkedin}`} target="_blank" rel="noopener noreferrer">
            {obj.linkedin}
          </a>
        </div>
      </div>
    </div>
  )
}

export default memo(InteractionPanel)
