import { FaReact, FaNodeJs, FaPython, FaGitAlt, FaDocker } from 'react-icons/fa'
import {
  SiJavascript,
  SiTypescript,
  SiMongodb,
  SiPostgresql,
  SiTailwindcss,
  SiExpress,
  SiPhp,
  SiLaravel,
  SiApachespark,
} from 'react-icons/si'
import { TbSql } from 'react-icons/tb'
import type { IconType } from 'react-icons'
import data from './portfolio.json'

// ─── TYPES ──────────────────────────────────────────────
export interface PersonalInfo {
  name: string
  roles: string[]
  tagline: string
  email: string
  github: string
  linkedin: string
  twitter: string
  resumeUrl: string
}

export interface AboutStat {
  label: string
  value: string
}

export interface AboutData {
  description: string[]
  stats: AboutStat[]
}

export interface Skill {
  name: string
  icon: IconType
  color: string
}

export interface Project {
  title: string
  description: string
  tags: string[]
  image: string
  github: string
  live: string
}

export interface ContactData {
  heading: string
  text: string
  location: string
  phone: string
}

// Map icon name strings from JSON to actual React icon components
const iconMap: Record<string, IconType> = {
  FaReact,
  FaNodeJs,
  FaPython,
  FaGitAlt,
  FaDocker,
  SiJavascript,
  SiTypescript,
  SiMongodb,
  SiPostgresql,
  SiTailwindcss,
  SiExpress,
  SiPhp,
  SiLaravel,
  SiApachespark,
  TbSql,
}

// Resolve skill icons from string names to components
export const skills: Skill[] = data.skills.map((skill) => ({
  ...skill,
  icon: iconMap[skill.icon] || FaReact,
}))

export const personalInfo: PersonalInfo = data.personalInfo
export const aboutData: AboutData = data.about
export const projects: Project[] = data.projects
export const contactData: ContactData = data.contact
