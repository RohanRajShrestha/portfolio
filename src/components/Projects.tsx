import { useState } from 'react'
import { FaGithub, FaExternalLinkAlt, FaGripVertical, FaTrashAlt, FaUndo } from 'react-icons/fa'
import { projects as initialProjects } from '../data/portfolioData'
import { useDragReorder } from '../hooks/useDragReorder'
import './Projects.css'

export default function Projects() {
  const {
    items: projects,
    isDragging: isProjectDragging,
    discardedIndex,
    handleDragStart, handleDragOver, handleDrop, handleDragEnd,
    handleDiscardOver, handleDiscardDrop, resetItems,
  } = useDragReorder(initialProjects)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null)
  const [discardHover, setDiscardHover] = useState(false)

  return (
    <section id="projects" className="section projects-section">
      <h2 className="section-title">
        My <span>Projects</span>
      </h2>
      <p className="section-subtitle">
        Some things I've built — drag to reorder
        {projects.length < initialProjects.length && (
          <button className="reset-btn inline-reset" onClick={resetItems} title="Restore all projects">
            <FaUndo /> Reset
          </button>
        )}
      </p>

      {/* Discard zone — appears when dragging */}
      <div
        className={`discard-zone ${isProjectDragging ? 'visible' : ''} ${discardHover ? 'hover' : ''}`}
        onDragOver={(e) => { handleDiscardOver(e); setDiscardHover(true) }}
        onDragLeave={() => setDiscardHover(false)}
        onDrop={() => { handleDiscardDrop(); setDiscardHover(false) }}
      >
        <FaTrashAlt className="discard-icon" />
        <span>Drop here to remove</span>
      </div>

      <div className="projects-grid">
        {projects.map((project, i) => (
          <article
            key={project.title + i}
            className={`project-card ${draggingIdx === i ? 'dragging' : ''} ${dragOverIdx === i ? 'drag-over' : ''} ${discardedIndex === i ? 'discarding' : ''}`}
            draggable
            onDragStart={() => { handleDragStart(i); setDraggingIdx(i) }}
            onDragOver={(e) => { handleDragOver(e, i); setDragOverIdx(i) }}
            onDrop={() => { handleDrop(); setDragOverIdx(null); setDraggingIdx(null) }}
            onDragEnd={() => { handleDragEnd(); setDragOverIdx(null); setDraggingIdx(null) }}
            onDragLeave={() => setDragOverIdx(null)}
          >
            <div className="drag-handle" title="Drag to reorder">
              <FaGripVertical />
            </div>
            <div className="project-image">
              <img src={project.image} alt={project.title} loading="lazy" />
              <div className="project-overlay">
                <div className="project-links">
                  <a href={project.github} target="_blank" rel="noreferrer" aria-label="View source code">
                    <FaGithub />
                  </a>
                  <a href={project.live} target="_blank" rel="noreferrer" aria-label="View live demo">
                    <FaExternalLinkAlt />
                  </a>
                </div>
              </div>
            </div>
            <div className="project-info">
              <h3 className="project-title">{project.title}</h3>
              <p className="project-description">{project.description}</p>
              <div className="project-tags">
                {project.tags.map((tag, j) => (
                  <span key={j} className="project-tag">{tag}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
