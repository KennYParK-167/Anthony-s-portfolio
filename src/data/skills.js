import { siDocker, siFigma, siGit, siJavascript, siPenpot, siPhp } from 'simple-icons'
import { Code2, Coffee, LayoutTemplate, PenTool, Server, Users } from '@lucide/vue'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * SKILLS — simple badges, grouped by category. No percentages, no progress bars.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Labels come from src/i18n/locales/{fr,en}.json → skills.items.<id>.
 * To add a skill: add an entry below and its label in both locale files.
 *   - Lucide icon  → icon: SomeLucideIcon
 *   - Brand icon   → brand: siSomeBrand (from 'simple-icons')
 */
export const skillGroups = [
  {
    id: 'development',
    icon: Code2,
    items: [
      { id: 'frontend', icon: LayoutTemplate },
      { id: 'backend', icon: Server },
      { id: 'javascript', brand: siJavascript },
      { id: 'php', brand: siPhp },
      { id: 'java', icon: Coffee },
    ],
  },
  {
    id: 'design',
    icon: PenTool,
    items: [
      { id: 'figma', brand: siFigma },
      { id: 'penpot', brand: siPenpot },
    ],
  },
  {
    id: 'collaboration',
    icon: Users,
    items: [
      { id: 'git', brand: siGit },
      { id: 'docker', brand: siDocker },
    ],
  },
]

/**
 * "Other tools" list — add tool names as plain strings, e.g.:
 *   export const otherTools = ['Git', 'Docker', 'Linux']
 * While the list is empty, a clearly marked "To be completed" badge is shown.
 */
export const otherTools = []
