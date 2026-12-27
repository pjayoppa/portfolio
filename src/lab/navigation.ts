import type { SymbolName } from '../Icon'
import type { Story } from '../Stack'

export const labs = {
  incident: {
    title: 'Incident response',
    icon: 'pulse',
    keywords: 'sql production trace timeout latency troubleshooting',
  },
  playground: { title: 'API playground', icon: 'code', keywords: 'postman json rest requests' },
  fleet: {
    title: 'Deployment map',
    icon: 'globe',
    keywords: 'iot fleet devices japan thailand philippines',
  },
  pipeline: {
    title: 'CI/CD pipeline',
    icon: 'branch',
    keywords: 'gitlab deploy rollback release uat',
  },
} as const satisfies Record<string, { title: string; icon: SymbolName; keywords: string }>
export type LabKey = keyof typeof labs
export const labKeys = Object.keys(labs) as LabKey[]
export const sections = ['Work', 'Lab', 'Experience', 'About', 'Contact']
export const resumeUrl = '/PJ-Abante-Resume.pdf'
export type Destination =
  { lab: LabKey } | { story: Story } | { section: string } | { resume: true }
export type Navigate = (to: Destination) => void
type Item = {
  label: string
  keywords?: string
  group: string
  icon: SymbolName
  destination: Destination
}
export const commands: Item[] = [
  { label: 'Download résumé', group: 'PDF', icon: 'file', destination: { resume: true } },
  ...labKeys.map((lab) => ({
    label: labs[lab].title,
    group: 'Lab',
    icon: labs[lab].icon,
    keywords: labs[lab].keywords,
    destination: { lab },
  })),
  {
    label: 'Cash-in and duplicate protection',
    group: 'RCBC',
    icon: 'cash',
    keywords: 'banking payments retry idempotency',
    destination: { story: 'payments' },
  },
  {
    label: 'Loans and application review',
    group: 'RCBC',
    icon: 'form',
    destination: { story: 'loans' },
  },
  {
    label: 'Request security and HMAC',
    group: 'RCBC',
    icon: 'shield',
    destination: { story: 'security' },
  },
  { label: 'Dashboard load time', group: 'RCBC', icon: 'time', destination: { story: 'speed' } },
  {
    label: 'Cold chain tour',
    group: 'IoT',
    icon: 'cube',
    keywords: 'raspberry pi cool innovation sensors camera sms container',
    destination: { story: 'sensors' },
  },
  ...sections.map((s) => ({
    label: s,
    group: 'Go to',
    icon: 'down' as const,
    destination: { section: s.toLowerCase() },
  })),
  {
    label: 'Career timeline and award',
    group: 'Go to',
    icon: 'award',
    keywords: 'journey most wanted',
    destination: { section: 'journey' },
  },
  {
    label: 'Skills and technology stack',
    group: 'Go to',
    icon: 'cpu',
    keywords: 'c# .net backend sql server gitlab linux flutter python',
    destination: { section: 'skills' },
  },
]
