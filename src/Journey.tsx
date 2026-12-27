import { useEffect, useRef, useState } from 'react'
import Icon, { type SymbolName } from './Icon'
import { type Destination, type Navigate } from './lab/navigation'

const milestones = [
  {
    year: 2019,
    title: 'Enterprise software',
    icon: 'code',
    copy: 'At Pacific Data Resources Asia, I worked on utility billing and tax mapping software. I improved billing reports and trained more than 20 city employees to use the mapping app.',
    link: 'See my experience',
    to: { section: 'experience' },
  },
  {
    year: 2021,
    title: 'From hardware to the cloud',
    icon: 'cpu',
    copy: 'I soldered and assembled the hardware, wrote the Python software and built a cloud API and customer portal for refrigerated containers. We delivered 20 devices across three countries.',
    link: 'Explore the fleet',
    to: { lab: 'fleet' },
  },
  {
    year: 2022,
    title: 'Building banking APIs',
    icon: 'shield',
    copy: 'I joined the RCBC team through Vertere Global Solutions in August. My work shifted to the APIs behind mobile and online banking.',
    link: 'Try the banking demo',
    to: { story: 'payments' },
  },
  {
    year: 2024,
    title: 'Joining RCBC directly',
    icon: 'branch',
    copy: 'In June I moved into a permanent role with the same banking team. My work spans API design, code reviews, mentoring and production deployments.',
    link: 'Run a sample release',
    to: { lab: 'pipeline' },
  },
  {
    year: 2026,
    title: 'Most Wanted Award',
    icon: 'award',
    copy: 'My RCBC team voted me the winner in the developer category. I received all 16 votes cast.',
    link: 'Explore my RCBC work',
    to: { section: 'experience' },
  },
] as const satisfies readonly {
  year: number
  title: string
  icon: SymbolName
  copy: string
  link: string
  to: Destination
}[]

export function Journey({ navigate }: { navigate: Navigate }) {
  const [active, setActive] = useState(milestones.length - 1)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const entry = milestones[active]
  return (
    <div ref={ref} className={'journey' + (visible ? ' in-view' : '')} id="journey">
      <div className="row journey-title">
        <Icon name="calendar" size={18} />
        <b>Engineering journey</b>
      </div>
      <div className="time-rail" role="group" aria-label="Career milestones">
        {milestones.map((m, i) => (
          <button
            key={m.year}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className={i <= active ? 'reached' : ''}
          >
            <span />
            <b>{m.year}</b>
          </button>
        ))}
      </div>
      <div className="milestone" key={entry.year}>
        {entry.year === 2026 ? (
          <div className="award-crop">
            <img
              src="/team-award.webp"
              width="1200"
              height="900"
              loading="lazy"
              alt="PJ holding his trophies at the 2026 team awards"
            />
          </div>
        ) : (
          <div className="year-art" aria-hidden="true">
            <Icon name={entry.icon} size={54} />
          </div>
        )}
        <div>
          <div aria-live="polite">
            <h4>{entry.title}</h4>
            <p>{entry.copy}</p>
          </div>
          <button className="try row" onClick={() => navigate(entry.to)}>
            {entry.link}
            <Icon name="next" size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

const stack = [
  {
    name: 'Backend',
    list: 'C# · .NET · ASP.NET Core · REST · SOAP',
    explain:
      'At RCBC, I designed the Loans API and integrated it with core banking services. I also reworked the credit card dashboard’s API calls, cutting average load time from 10 seconds to 1–2.',
    link: 'Compare load times',
    to: { story: 'speed' },
  },
  {
    name: 'Data',
    list: 'SQL Server · MySQL · PostgreSQL · Oracle',
    explain:
      'I design SQL Server schemas and optimize stored procedures for banking workloads. On the Raspberry Pi, I used MySQL to keep recording when mobile data dropped.',
    link: 'Investigate a slow query',
    to: { lab: 'incident' },
  },
  {
    name: 'Delivery',
    list: 'Git · GitLab CI/CD · IIS · Linux · Postman',
    explain:
      'I review changes in GitLab, run pipelines for UAT and production deployments, and investigate incidents after release.',
    link: 'Run the pipeline',
    to: { lab: 'pipeline' },
  },
  {
    name: 'Security',
    list: 'HMAC · OAuth · mTLS · JWS · JWE',
    explain:
      'I added HMAC validation to mobile banking APIs and worked on authentication, signing and encryption for partner integrations.',
    link: 'Test request integrity',
    to: { story: 'security' },
  },
  {
    name: 'Devices',
    list: 'Python · Raspberry Pi · Flutter · Dart · SSH',
    explain:
      'Python collected sensor readings and monitored the Pi. My independent Flutter app uses SSH to check device health and inspect stored data.',
    link: 'Explore the device',
    to: { story: 'sensors' },
  },
] as const
export function TechStack({ navigate }: { navigate: Navigate }) {
  return (
    <div id="skills">
      <h3>Technology stack</h3>
      {stack.map((skill) => (
        <details key={skill.name} name="skills">
          <summary>
            <b>{skill.name}</b>
            <span>{skill.list}</span>
            <Icon name="plus" size={16} />
          </summary>
          <p>{skill.explain}</p>
          <button className="try row" onClick={() => navigate(skill.to)}>
            {skill.link}
            <Icon name="next" size={16} />
          </button>
        </details>
      ))}
    </div>
  )
}
