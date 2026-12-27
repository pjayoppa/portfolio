import { useState } from 'react'
import Icon, { type SymbolName } from '../Icon'
import type { LabKey } from './navigation'

import type { Route } from './models'

type Flow = Exclude<LabKey, 'playground'> | Route
type Node = [SymbolName, string, string]
const paths: Record<Flow, Node[]> = {
  incident: [
    [
      'phone',
      'Client',
      'The app asks for recent account activity. Its loading time includes every service in this path.',
    ],
    [
      'shield',
      'Gateway',
      'The gateway forwards the request and records when it times out. Check the timing at each hop.',
    ],
    [
      'server',
      '.NET API',
      'The API assembles the account summary. Its trace isolates how much time it spends waiting for SQL.',
    ],
    [
      'form',
      'SQL Server',
      'The activity query filters by account and date. A matching index lets the database find the relevant rows quickly.',
    ],
  ],
  loans: [
    [
      'form',
      'Application',
      'The app submits a loan amount and employment details for a fictional applicant.',
    ],
    [
      'server',
      'Loans API',
      'The sample service checks that the amount is a positive whole number within the demo range.',
    ],
    [
      'check',
      'Validation',
      'Missing employment information stops this application. The response shows which field to correct.',
    ],
    [
      'book',
      'Review',
      'A complete request reaches review. The 202 response leaves the loan decision pending.',
    ],
  ],
  dashboard: [
    ['phone', 'App', 'A customer opens the credit card dashboard in the mobile app.'],
    ['server', 'API', 'I restructured the backend API calls that supplied this screen.'],
    [
      'time',
      'Load time',
      'Average load time fell from 10 seconds to 1–2 seconds. This simulation uses 1.5 seconds for the optimized path.',
    ],
    [
      'pulse',
      'Result',
      'Compare the illustrativeLoadMs values in the two sample responses. Both return the same masked card details.',
    ],
  ],
  verify: [
    ['form', 'Original', 'The original field contains the sample message to sign.'],
    [
      'shield',
      'HMAC',
      'Web Crypto creates a temporary key and signs the original text in this tab.',
    ],
    ['code', 'Received', 'Edit the received field to simulate a change in transit.'],
    [
      'check',
      'Verify',
      'The browser checks the signature against the received text. A change to the message returns a simulated 401.',
    ],
  ],
  devices: [
    [
      'sensor',
      'Reading',
      'A sample device reports container temperature, humidity and the processor temperature.',
    ],
    ['cpu', 'Pi', 'The Raspberry Pi stores readings locally, even during a mobile data outage.'],
    [
      'cloud',
      'Cloud API',
      'The device sends stored readings to my API once the LTE connection returns.',
    ],
    [
      'globe',
      'Country',
      'This example filters fictional readings by country code. The markers on the deployment map show those same groups.',
    ],
  ],
  'cash-in': [
    [
      'phone',
      'App',
      'The client attaches a request ID to each new transfer. A retry carries the original ID.',
    ],
    [
      'shield',
      'API',
      'The service validates the request before passing it to the duplicate check.',
    ],
    [
      'server',
      'Ledger',
      'A duplicate ID is rejected. The playground demonstrates this using a temporary ledger in the browser.',
    ],
    [
      'cash',
      'Credit',
      'An accepted transfer credits the account once. Compare the response to a retry with that same ID.',
    ],
  ],
  fleet: [
    [
      'sensor',
      'Controller',
      'The refrigeration controller manages cooling and shares readings with the monitor over TCP/IP.',
    ],
    [
      'cpu',
      'Pi + MySQL',
      'Python logs measurements on the Raspberry Pi, so the device can continue recording without mobile data.',
    ],
    [
      'signal',
      'LTE + API',
      'The SIM7600 provides mobile data. The Pi uses my API to send its backlog when the connection returns.',
    ],
    [
      'cloud',
      'Azure',
      'The API stores the uploaded data in Azure. My customer portal displays equipment readings and history.',
    ],
  ],
  pipeline: [
    [
      'branch',
      'Repository',
      'A change enters a GitLab pipeline. This example simulates a dashboard service release.',
    ],
    [
      'code',
      'Build & test',
      'The runner builds a .NET artifact and tests the APIs. The same artifact moves through the release.',
    ],
    [
      'server',
      'UAT',
      'The acceptance environment gives testers a chance to check business behavior before promotion.',
    ],
    [
      'cloud',
      'Production',
      'A health check determines whether the release can receive traffic. The previous version stays available for rollback in this simulation.',
    ],
  ],
}
export default function Architecture({ view }: { view: Flow }) {
  const [selected, setSelected] = useState(0)
  const nodes = paths[view]
  return (
    <details className="architecture">
      <summary>
        <Icon name="nodes" size={19} /> Explore architecture <Icon name="plus" size={17} />
      </summary>
      <div className="architecture-content">
        <div className="node-path" role="group" aria-label="Architecture components">
          {nodes.map(([icon, title], i) => (
            <button key={title} aria-pressed={i === selected} onClick={() => setSelected(i)}>
              <span>
                <Icon name={icon} size={21} />
              </span>
              {title}
            </button>
          ))}
        </div>
        <p role="status">{nodes[selected][2]}</p>
      </div>
    </details>
  )
}
