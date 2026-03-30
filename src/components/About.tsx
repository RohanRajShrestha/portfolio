import { useState } from 'react'
import { FaTrashAlt, FaUndo } from 'react-icons/fa'
import { aboutData, skills as initialSkills, personalInfo } from '../data/portfolioData'
import { useGitHubStats } from '../hooks/useGitHubStats'
import { useDragReorder } from '../hooks/useDragReorder'
import './About.css'

export default function About() {
  const { repos, loading } = useGitHubStats(personalInfo.github)
  const {
    items: skills,
    isDragging: isSkillDragging,
    discardedIndex,
    handleDragStart, handleDragOver, handleDrop, handleDragEnd,
    handleDiscardOver, handleDiscardDrop, resetItems,
  } = useDragReorder(initialSkills)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null)
  const [discardHover, setDiscardHover] = useState(false)

  // Merge static stats with live GitHub repos count
  const allStats = [
    ...aboutData.stats,
    { label: 'GitHub Repos', value: loading ? '...' : `${repos}` },
  ]
  return (
    <section id="about" className="section about-section">
      <h2 className="section-title">
        About <span>Me</span>
      </h2>
      <p className="section-subtitle">Get to know me better</p>

      <div className="about-grid">
        <div className="about-text">
          {aboutData.description.map((para, i) => (
            <p key={i}>{para}</p>
          ))}

          <div className="about-stats">
            {allStats.map((stat, i) => (
              <div key={i} className="stat-card">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="about-skills">
          <div className="skills-header-row">
            <h3 className="skills-heading">Tech Stack <span className="skills-drag-hint">— drag to reorder</span></h3>
            {skills.length < initialSkills.length && (
              <button className="reset-btn" onClick={resetItems} title="Restore all skills">
                <FaUndo /> Reset
              </button>
            )}
          </div>

          {/* Discard zone — appears when dragging */}
          <div
            className={`discard-zone ${isSkillDragging ? 'visible' : ''} ${discardHover ? 'hover' : ''}`}
            onDragOver={(e) => { handleDiscardOver(e); setDiscardHover(true) }}
            onDragLeave={() => setDiscardHover(false)}
            onDrop={() => { handleDiscardDrop(); setDiscardHover(false) }}
          >
            <FaTrashAlt className="discard-icon" />
            <span>Drop here to remove</span>
          </div>

          <div className="skills-grid">
            {skills.map((skill, i) => (
              <div
                key={skill.name + i}
                className={`skill-item ${draggingIdx === i ? 'dragging' : ''} ${dragOverIdx === i ? 'drag-over' : ''} ${discardedIndex === i ? 'discarding' : ''}`}
                style={{ '--skill-color': skill.color } as React.CSSProperties}
                draggable
                onDragStart={() => { handleDragStart(i); setDraggingIdx(i) }}
                onDragOver={(e) => { handleDragOver(e, i); setDragOverIdx(i) }}
                onDrop={() => { handleDrop(); setDragOverIdx(null); setDraggingIdx(null) }}
                onDragEnd={() => { handleDragEnd(); setDragOverIdx(null); setDraggingIdx(null) }}
                onDragLeave={() => setDragOverIdx(null)}
              >
                <skill.icon className="skill-icon" />
                <span className="skill-name">{skill.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
