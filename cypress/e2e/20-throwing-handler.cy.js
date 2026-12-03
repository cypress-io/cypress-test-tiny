// Case 20: a user's handler on one of the async lifecycle events rejects.
// monkeypatchBeforeAsync awaits the handlers before calling Mocha's
// continuation, so a rejection may skip the continuation and stop the run.
// Pick the event with --expose SPIKE_CASE=<event>. Run alone with a kill deadline.
// (run with --config testTimeout=0 --expose SPIKE_CASE=<event>)
import { logEvent } from '../support/spike'

const EVENTS = ['test:before:run:async', 'test:before:after:run:async', 'test:after:run:async']
const event = Cypress.expose('SPIKE_CASE')

if (!EVENTS.includes(event)) {
  throw new Error(`set --expose SPIKE_CASE to one of ${EVENTS.join(', ')}`)
}

let fired = false

Cypress.on(event, async () => {
  if (fired) return

  fired = true
  logEvent(`${event} handler rejects`)
  throw new Error(`handler on ${event} rejected`)
})

describe(`case 20: ${event} handler rejects`, () => {
  it('first test', () => {
    cy.visit('/')
  })

  it('second test', () => {
    cy.visit('/')
  })
})
