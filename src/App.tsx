import { useEffect, useState } from 'react'
import Icon from './Icon'
import Stack, { type Story } from './Stack'
import Studio from './Studio'
import { BankArt, ContainerArt } from './Artwork'
import Lab from './lab/Lab'
import { sections, resumeUrl, type LabKey, type Navigate } from './lab/navigation'
import Palette from './Palette'
import { Journey, TechStack } from './Journey'
import './App.css'
import './career.css'

const github = 'https://github.com/pjayoppa'
const linkedin = 'https://www.linkedin.com/in/pj-abante-6b90571a2'
const email = 'abante.peejay@gmail.com'
const roles = [
  {
    company: 'RCBC',
    title: 'Analyst Programmer · Junior Assistant Manager',
    date: 'Aug 2022 – Present',
    intro:
      'I develop online banking APIs for Rizal Commercial Banking Corporation. I joined through Vertere Global Solutions in August 2022 and moved to a permanent role in June 2024.',
    points: [
      'Designed the Loans API, from processing rules and database schemas to integrations with core banking systems.',
      'Integrated a financial partner’s virtual account onboarding flow and secured API integrations with OAuth, mTLS, JWS and JWE.',
      'Reviewed code, mentored junior developers, estimated work and wrote API documentation. I also deployed through GitLab CI/CD and diagnosed production incidents.',
    ],
  },
  {
    company: 'Pacific Data Resources Asia',
    title: 'Software Engineer · Client projects',
    date: 'Jul 2019 – Aug 2022',
    intro:
      'I worked on embedded software, customer-facing web applications and reporting systems for three clients.',
    points: [
      'Cool Innovation Japan — I built the monitoring devices, cloud API and web portal for refrigerated containers. We delivered 20 devices across Japan, Thailand and the Philippines.',
      'Clark Electric — Updated billing logic and SQL Server Reporting Services reports to improve the accuracy of printed bills.',
      'Valenzuela City Government — Improved map loading and tax report exports in the iGIS web app, then trained more than 20 city employees.',
    ],
  },
]
function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <time>
      {now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })}
    </time>
  )
}
function Socials() {
  return (
    <div className="socials row">
      <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer">
        <Icon name="github" size={22} />
      </a>
      <a aria-label="LinkedIn" href={linkedin} target="_blank" rel="noreferrer">
        <Icon name="linkedin" size={22} />
      </a>
    </div>
  )
}
function ThemeToggle() {
  const [violet, setViolet] = useState(() => document.documentElement.dataset.theme === 'violet')
  const label = violet ? 'Switch to light mode' : 'Switch to dark violet mode'

  function toggle() {
    const next = violet ? 'light' : 'violet'
    document.documentElement.dataset.theme = next
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta)
      meta.content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
    setViolet(!violet)
    try {
      localStorage.setItem('pj-theme', next)
    } catch {
      // Keep the active selection for this page even with storage disabled.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <Icon name={violet ? 'sun' : 'moon'} size={19} />
    </button>
  )
}

function Header({ find }: { find: () => void }) {
  const [menu, setMenu] = useState(false)
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const update = () => {
      const id = sections.findLast(
        (n) =>
          (document.getElementById(n.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <
          window.innerHeight * 0.38,
      )
      setCurrent(
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
          ? 'Contact'
          : id || '',
      )
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
      }}
    >
      <div className="wrap topbar row between">
        <a className="brand row" href="#top" onClick={() => setMenu(false)}>
          <span className="brand-mark" aria-hidden="true" />
          PJ Abante
        </a>
        <button
          className="menu"
          aria-label={menu ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menu}
          aria-controls="nav"
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? 'close' : 'menu'} size={25} />
        </button>
        <nav id="nav" className={menu ? 'expanded' : ''}>
          {sections.map((n) => (
            <a
              key={n}
              aria-current={current === n ? 'location' : undefined}
              href={'#' + n.toLowerCase()}
              onClick={() => setMenu(false)}
            >
              {n}
            </a>
          ))}
        </nav>
        <div className="header-tools row">
          <Socials />
          <button
            className="quick-find row"
            aria-label="Open command palette"
            title="Search the portfolio (Ctrl or ⌘ + K)"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+k Meta+k"
            onClick={() => {
              setMenu(false)
              find()
            }}
          >
            <Icon name="search" size={17} />
            <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
function Experience({ navigate }: { navigate: Navigate }) {
  return (
    <section id="experience" className="wrap split ruled">
      <div className="experience-aside">
        <h2>Experience</h2>
        <a href={resumeUrl} className="try row" download>
          Download résumé <Icon name="file" size={17} />
        </a>
      </div>
      <div>
        {roles.map((r, i) => (
          <article className="job" key={r.company}>
            <div className="row between">
              <h3>{r.company}</h3>
              <span className="mono">{r.date}</span>
            </div>
            <strong>{r.title}</strong>
            <p>{r.intro}</p>
            {i === 0 && (
              <div className="honor row">
                <Icon name="award" size={23} />
                <div>
                  <b>Most Wanted Award · Developer, 2026</b>
                  <p>Unanimous team vote · 16 of 16 votes cast.</p>
                </div>
              </div>
            )}
            <details>
              <summary>
                What I worked on <Icon name="plus" size={17} />
              </summary>
              <ul>
                {r.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </details>
          </article>
        ))}
        <Journey navigate={navigate} />
      </div>
    </section>
  )
}
function Contact() {
  const [copied, setCopied] = useState('')
  useEffect(() => {
    if (copied) {
      const id = setTimeout(() => setCopied(''), 3200)
      return () => clearTimeout(id)
    }
  }, [copied])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied('Copied!')
    } catch {
      setCopied('Select the address to copy it manually.')
    }
  }
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="row between invitation">
          <div>
            <h2>
              Get in touch<span>.</span>
            </h2>
            <p>For backend roles, project questions or a conversation about the work.</p>
          </div>
          <div className="row address">
            <a href={'mailto:' + email}>{email}</a>
            <button aria-label="Copy email address" onClick={copy}>
              <Icon name={copied === 'Copied!' ? 'check' : 'copy'} />
            </button>
            <span role="status">{copied}</span>
          </div>
        </div>
        <div className="row between bottom">
          <small>© {new Date().getFullYear()} PJ Abante</small>
          <Socials />
          <a href="#top" className="row">
            Back to top <Icon name="up" size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
export default function App() {
  const [story, setStory] = useState<Story | null>(null)
  const [lab, setLab] = useState<LabKey>('incident')
  const [finder, setFinder] = useState(false)
  useEffect(() => {
    function onShortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.altKey) {
        e.preventDefault()
        if (!story) setFinder((open) => !open)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [story])
  const navigate: Navigate = (to) => {
    if ('story' in to) {
      setStory(to.story)
      return
    }
    if ('resume' in to) {
      document.querySelector<HTMLAnchorElement>('a[download]')?.click()
      return
    }
    if ('lab' in to) setLab(to.lab)
    const target = document.getElementById('lab' in to ? 'lab' : to.section)
    if (target) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
  }
  return (
    <div id="top">
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Header find={() => setFinder(true)} />
      <main>
        <section className="hero wrap">
          <div className="opening">
            <div className="location row mono">
              <a href="#contact" className="availability row">
                <span className="beacon" />
                Open to opportunities
              </a>
              <i />
              Taguig, PH <Clock />
            </div>
            <h1>
              Backend
              <br />
              Engineer<span>.</span>
            </h1>
            <p>
              I’m PJ Abante. I build secure .NET APIs for mobile banking and IoT systems for
              refrigerated cargo.
            </p>
            <div className="row actions">
              <a className="btn" href="#work">
                Explore work <Icon name="down" size={18} />
              </a>
              <a className="btn outline" href={resumeUrl} download>
                Résumé <Icon name="file" size={18} />
              </a>
            </div>
          </div>
          <Stack open={setStory} />
        </section>
        <section className="wrap ruled" id="work">
          <h2>Selected work</h2>
          <div className="cards">
            <button
              className="feature"
              aria-label="Run the banking demo"
              onClick={() => setStory('payments')}
              aria-haspopup="dialog"
            >
              <div className="cover financial">
                <span className="category mono">01 / Banking</span>
                <BankArt />
                <span className="launch">
                  <Icon name="link" size={23} />
                </span>
              </div>
              <div className="caption">
                <span className="mono">RCBC · C# / .NET / SQL Server</span>
                <h3>What if you tap twice?</h3>
                <p>
                  Try a duplicate cash-in, trace a loan application, test a signed request or race
                  the old and new card dashboards.
                </p>
                <span className="try row">
                  Run the banking demo <Icon name="next" size={18} />
                </span>
              </div>
            </button>
            <button
              className="feature"
              aria-label="Run the IoT demo"
              onClick={() => setStory('sensors')}
              aria-haspopup="dialog"
            >
              <div className="cover cargo">
                <span className="category mono">02 / IoT</span>
                <ContainerArt />
                <span className="launch">
                  <Icon name="link" size={23} />
                </span>
              </div>
              <div className="caption">
                <span className="mono">Cool Innovation · Python / Raspberry Pi</span>
                <h3>Cold storage, on the move</h3>
                <p>
                  I soldered and assembled the monitoring hardware, programmed the Raspberry Pi and
                  built the API that stored readings in Azure.
                </p>
                <span className="try row">
                  Run the IoT demo <Icon name="next" size={18} />
                </span>
              </div>
            </button>
          </div>
          <details className="independent">
            <summary>
              <span className="row">
                <span className="appIcon">
                  <Icon name="phone" size={22} />
                </span>
                IoT device diagnostics app
              </span>
              <span className="mono">Independent project</span>
              <Icon name="plus" />
            </summary>
            <p>
              I built a Flutter app to inspect a Raspberry Pi remotely. It connects over SSH, runs
              Python scripts for CPU, memory, temperature and uptime, and lets me inspect sensor
              readings and MySQL logs from a phone.
            </p>
          </details>
        </section>
        <Lab current={lab} setCurrent={setLab} />
        <Experience navigate={navigate} />
        <section id="about" className="wrap split ruled">
          <h2>About me</h2>
          <div>
            <p className="bio">
              I’m PJ, a software engineer based in Taguig, Philippines. In more than seven years of
              development, I’ve worked on everything from city tax maps to banking APIs.
            </p>
            <p>
              One of my first big lessons came from refrigerated containers. A device still had to
              record what happened when the network dropped. At RCBC, I ask a similar question. If a
              payment goes through but the app times out, what happens when the customer tries
              again?
            </p>
            <TechStack navigate={navigate} />
            <a className="try row" href={github} target="_blank" rel="noreferrer">
              Explore my GitHub <Icon name="link" size={18} />
            </a>
          </div>
        </section>
      </main>
      <Contact />
      {finder && <Palette close={() => setFinder(false)} navigate={navigate} />}
      {story && <Studio initial={story} close={() => setStory(null)} />}
    </div>
  )
}
